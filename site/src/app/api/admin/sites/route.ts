import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";

/** GET /api/admin/sites — لیست سایت‌های میزبانی‌شده و پروژه‌ها (فقط ادمین) */
export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "فقط ادمین." }, { status: 403 });
  }
  const [pages, projects] = await Promise.all([
    prisma.hostedPage.findMany({
      select: {
        id: true,
        slug: true,
        title: true,
        views: true,
        blocked: true,
        videoPending: true,
        createdAt: true,
        user: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.siteProject.findMany({
      select: {
        id: true,
        slug: true,
        name: true,
        views: true,
        blocked: true,
        videoPending: true,
        createdAt: true,
        user: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);
  return NextResponse.json({ pages, projects });
}