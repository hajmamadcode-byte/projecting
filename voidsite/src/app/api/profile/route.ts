import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/** GET /api/profile — کاربر جاری + به‌روزرسانی lastSeen */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ user: null });
  await prisma.user
    .update({ where: { id: user.id }, data: { lastSeen: new Date() } })
    .catch(() => null);
  return NextResponse.json({
    user: { username: user.username, email: user.email, role: user.role },
  });
}
