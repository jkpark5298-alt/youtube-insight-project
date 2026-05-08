import { google } from "googleapis";
import { createGoogleOAuth2Client } from "@/lib/google";
import { prisma } from "@/lib/prisma";
import { YoutubeTranscript } from "youtube-transcript";
import { summarizeTranscriptToJson } from "@/lib/claude";

async function getAccessTokenFromRefreshToken(refreshToken: string) {
  const oauth2 = createGoogleOAuth2Client();
  oauth2.setCredentials({ refresh_token: refreshToken });
  const { token } = await oauth2.getAccessToken();
  if (!token) throw new Error("Failed to refresh access token");
  return token;
}

export async function syncLatestFromSubscriptionsForUser(args: {
  userId: string;
  maxChannels?: number;
}) {
  const account = await prisma.account.findFirst({
    where: { userId: args.userId, provider: "google" },
  });
  if (!account?.refresh_token) {
    throw new Error("Missing Google refresh token. Re-login and consent again.");
  }

  const accessToken = await getAccessTokenFromRefreshToken(account.refresh_token);
  const youtube = google.youtube({ version: "v3" });

  const subsResp = await youtube.subscriptions.list({
    mine: true,
    part: ["snippet"],
    maxResults: Math.min(args.maxChannels ?? 25, 50),
    auth: accessToken,
  });

  const channels =
    subsResp.data.items
      ?.map((i) => ({
        channelId: i.snippet?.resourceId?.channelId ?? null,
        channelTitle: i.snippet?.title ?? null,
      }))
      .filter((c): c is { channelId: string; channelTitle: string | null } =>
        Boolean(c.channelId),
      ) ?? [];

  const createdVideos: string[] = [];

  for (const ch of channels) {
    const latest = await youtube.search.list({
      part: ["snippet"],
      channelId: ch.channelId,
      type: ["video"],
      order: "date",
      maxResults: 1,
      auth: accessToken,
    });

    const item = latest.data.items?.[0];
    const videoId = item?.id?.videoId ?? null;
    const title = item?.snippet?.title ?? null;
    const publishedAt = item?.snippet?.publishedAt
      ? new Date(item.snippet.publishedAt)
      : null;

    if (!videoId) continue;

    const existing = await prisma.video.findUnique({
      where: { userId_videoId: { userId: args.userId, videoId } },
      select: { id: true },
    });
    if (existing) continue;

    const sourceUrl = `https://www.youtube.com/watch?v=${videoId}`;
    const video = await prisma.video.create({
      data: {
        userId: args.userId,
        videoId,
        sourceUrl,
        channelId: ch.channelId,
        channelTitle: ch.channelTitle,
        title,
        publishedAt: publishedAt ?? undefined,
      },
    });

    const transcriptItems = await YoutubeTranscript.fetchTranscript(videoId).catch(
      () => null,
    );
    if (!transcriptItems || transcriptItems.length === 0) continue;

    const transcriptText = transcriptItems.map((t) => t.text).join(" ");
    await prisma.transcript.create({
      data: { videoPkId: video.id, text: transcriptText, source: "captions" },
    });

    const summary = await summarizeTranscriptToJson({
      title,
      channelTitle: ch.channelTitle,
      transcriptText,
    });

    await prisma.summary.create({
      data: {
        videoPkId: video.id,
        threeLines: summary.threeLines,
        keywordsJson: JSON.stringify(summary.keywords),
        category: summary.category,
        outlineJson: JSON.stringify(summary.outline),
        factCheckJson: summary.factCheck ? JSON.stringify(summary.factCheck) : null,
      },
    });

    createdVideos.push(videoId);
  }

  return { channelsChecked: channels.length, createdVideos };
}

