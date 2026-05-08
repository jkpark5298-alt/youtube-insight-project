import { NextResponse } from "next/server";
import { syncLatestFromSubscriptionsForUser } from "@/lib/sync";
import { requireUserId } from "@/lib/current-user";

export const runtime = "nodejs";

export async function POST() {
  const userId = await requireUserId();
  if (!userId) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });

  const result = await syncLatestFromSubscriptionsForUser({ userId });
  return NextResponse.json({ ok: true, ...result });
}

