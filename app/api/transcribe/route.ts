import { NextResponse } from "next/server";
import OpenAI from "openai";
import { requireUserId } from "@/lib/current-user";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const userId = await requireUserId();
  if (!userId) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Missing OPENAI_API_KEY" }, { status: 500 });
  }

  const openai = new OpenAI({ apiKey });

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "MISSING_FILE" }, { status: 400 });
  }

  const resp = await openai.audio.transcriptions.create({
    file,
    model: "whisper-1",
    response_format: "json",
  });

  return NextResponse.json({ ok: true, text: resp.text });
}

