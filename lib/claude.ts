import Anthropic from "@anthropic-ai/sdk";

export type VideoSummaryPayload = {
  threeLines: string;
  keywords: string[];
  category: "knowledge" | "politics_news" | "other";
  outline: Array<{ title: string; bullets: string[] }>;
  factCheck?: Array<{
    claim: string;
    assessment: "likely_true" | "likely_false" | "uncertain";
    reasoning: string;
    sources: Array<{ title: string; url: string }>;
  }>;
};

export async function summarizeTranscriptToJson(args: {
  title?: string | null;
  channelTitle?: string | null;
  transcriptText: string;
}): Promise<VideoSummaryPayload> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("Missing ANTHROPIC_API_KEY");
  }

  const client = new Anthropic({ apiKey });

  const prompt = [
    "You are a Korean analyst. Summarize a YouTube video transcript.",
    "Return ONLY valid JSON with this exact shape:",
    JSON.stringify(
      {
        threeLines: "string (3 lines, Korean)",
        keywords: ["string"],
        category: "knowledge | politics_news | other",
        outline: [{ title: "string", bullets: ["string"] }],
        factCheck: [
          {
            claim: "string",
            assessment: "likely_true | likely_false | uncertain",
            reasoning: "string",
            sources: [{ title: "string", url: "https://..." }],
          },
        ],
      },
      null,
      2,
    ),
    "Rules:",
    "- threeLines must be exactly 3 lines separated by \\n.",
    "- keywords: 5~12 items.",
    "- category: choose best fit.",
    "- factCheck: include ONLY if there are checkable factual claims; if unsure, set assessment=uncertain and provide minimal credible sources (official stats, major outlets, papers).",
    "",
    `Video title: ${args.title ?? ""}`,
    `Channel: ${args.channelTitle ?? ""}`,
    "",
    "Transcript:",
    args.transcriptText.slice(0, 120_000),
  ].join("\n");

  const resp = await client.messages.create({
    model: "claude-3-5-sonnet-latest",
    max_tokens: 1400,
    temperature: 0.2,
    messages: [{ role: "user", content: prompt }],
  });

  const text =
    resp.content
      .map((c) => (c.type === "text" ? c.text : ""))
      .join("")
      .trim() ?? "";

  return JSON.parse(text) as VideoSummaryPayload;
}

