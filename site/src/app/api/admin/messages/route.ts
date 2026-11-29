import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";

/** GET /api/admin/messages — مشاهده پیام‌های پیام‌رسان (فقط ادمین) */
export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "فقط ادمین." }, { status: 403 });
  }
  const messages = await prisma.message.findMany({
    orderBy: { createdAt: "desc" },
    take: 500,
    include: {
      from: { select: { name: true, email: true } },
      to: { select: { name: true, email: true } },
    },
  });
  return NextResponse.json({ messages });
}