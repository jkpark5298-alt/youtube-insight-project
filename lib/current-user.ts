import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function requireUserId() {
  const session = (await auth()) as any;
  const email = session?.user?.email as string | undefined;
  if (!email) return null;
  const user = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  return user?.id ?? null;
}

