import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { extractYouTubeVideoId } from "@/lib/youtube";
import { summarizeTranscriptToJson } from "@/lib/claude";
import { YoutubeTranscript } from "youtube-transcript";
import { requireUserId } from "@/lib/current-user";

export const runtime = "nodejs";

const BodySchema = z.object({
  url: z.string().min(1),
});

export async function POST(req: Request) {
  const userId = await requireUserId();
  if (!userId) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const body = BodySchema.safeParse(await req.json().catch(() => null));
  if (!body.success) {
    return NextResponse.json({ error: "INVALID_BODY" }, { status: 400 });
  }

  const url = body.data.url.trim();
  const videoId = extractYouTubeVideoId(url);
  if (!videoId) {
    return NextResponse.json({ error: "INVALID_YOUTUBE_URL" }, { status: 400 });
  }

  const transcriptItems = await YoutubeTranscript.fetchTranscript(videoId).catch(
    () => null,
  );

  if (!transcriptItems || transcriptItems.length === 0) {
    return NextResponse.json(
      {
        error: "NO_CAPTIONS",
        message:
          "이 영상은 자막(캡션) 데이터를 가져올 수 없습니다. 음성 파일 업로드(Whisper 전사) 방식으로 진행해주세요.",
      },
      { status: 422 },
    );
  }

  const transcriptText = transcriptItems.map((t) => t.text).join(" ");

  const existing = await prisma.video.upsert({
    where: { userId_videoId: { userId, videoId } },
    update: { sourceUrl: url },
    create: { userId, videoId, sourceUrl: url },
  });

  await prisma.transcript.upsert({
    where: { videoPkId: existing.id },
    update: { text: transcriptText, source: "captions" },
    create: { videoPkId: existing.id, text: transcriptText, source: "captions" },
  });

  const summary = await summarizeTranscriptToJson({
    title: existing.title,
    channelTitle: existing.channelTitle,
    transcriptText,
  });

  await prisma.summary.upsert({
    where: { videoPkId: existing.id },
    update: {
      threeLines: summary.threeLines,
      keywordsJson: JSON.stringify(summary.keywords),
      category: summary.category,
      outlineJson: JSON.stringify(summary.outline),
      factCheckJson: summary.factCheck ? JSON.stringify(summary.factCheck) : null,
    },
    create: {
      videoPkId: existing.id,
      threeLines: summary.threeLines,
      keywordsJson: JSON.stringify(summary.keywords),
      category: summary.category,
      outlineJson: JSON.stringify(summary.outline),
      factCheckJson: summary.factCheck ? JSON.stringify(summary.factCheck) : null,
    },
  });

  return NextResponse.json({
    ok: true,
    video: { id: existing.id, videoId, url },
    summary,
  });
}

