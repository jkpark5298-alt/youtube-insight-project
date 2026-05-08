import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { syncLatestFromSubscriptionsForUser } from "@/lib/sync";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const provided = new URL(req.url).searchParams.get("secret");
    if (provided !== secret) {
      return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
    }
  }

  const users = await prisma.user.findMany({ select: { id: true, email: true } });
  const results: Array<{
    userId: string;
    ok: boolean;
    channelsChecked?: number;
    createdVideos?: string[];
    error?: string;
  }> = [];

  for (const u of users) {
    try {
      const r = await syncLatestFromSubscriptionsForUser({ userId: u.id });
      results.push({ userId: u.id, ok: true, ...r });
    } catch (e) {
      results.push({
        userId: u.id,
        ok: false,
        error: e instanceof Error ? e.message : "Unknown error",
      });
    }
  }

  return NextResponse.json({ ok: true, results });
}

