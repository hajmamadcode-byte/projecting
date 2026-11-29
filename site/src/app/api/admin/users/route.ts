import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";

/** GET /api/admin/users — لیست کاربران (فقط ادمین) */
export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "فقط ادمین." }, { status: 403 });
  }
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      vip: true,
      banned: true,
      warning: true,
      createdAt: true,
      _count: { select: { pages: true, projects: true, tickets: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ users });
}