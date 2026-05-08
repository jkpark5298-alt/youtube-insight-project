import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/current-user";

export const runtime = "nodejs";

export async function GET() {
  const userId = await requireUserId();
  if (!userId) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const items = await prisma.video.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { summary: true },
  });

  return NextResponse.json({
    ok: true,
    items: items.map((v: (typeof items)[number]) => ({
      id: v.id,
      videoId: v.videoId,
      sourceUrl: v.sourceUrl,
      title: v.title,
      channelTitle: v.channelTitle,
      createdAt: v.createdAt,
      summary: v.summary
        ? {
            threeLines: v.summary.threeLines,
            keywords: JSON.parse(v.summary.keywordsJson) as string[],
            category: v.summary.category,
          }
        : null,
    })),
  });
}

