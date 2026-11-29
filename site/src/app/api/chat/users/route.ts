import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

/** GET /api/chat/users — لیست کاربران برای گفتگو (به‌جز خودم) */
export async function GET() {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ error: "احراز هویت نشده است." }, { status: 401 });

  const users = await prisma.user.findMany({
    where: { id: { not: me.id } },
    select: { id: true, name: true, email: true, role: true, vip: true },
    orderBy: { name: "asc" },
  });
  return NextResponse.json({ users, meId: me.id });
}