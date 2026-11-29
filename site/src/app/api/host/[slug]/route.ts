import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, isAdmin } from "@/lib/auth";
import { assertSameOrigin } from "@/lib/csrf";

type Ctx = { params: Promise<{ slug: string }> };

/** GET /api/host/[slug] — دریافت صفحه (فقط مالک یا مدیر) */
export async function GET(_request: NextRequest, { params }: Ctx) {
  const user = await getCurrentUser();
  const admin = await isAdmin();
  if (!user && !admin) {
    return NextResponse.json({ error: "احراز هویت نشده است." }, { status: 401 });
  }
  const { slug } = await params;
  const page = await prisma.hostedPage.findUnique({ where: { slug } });
  if (!page) return NextResponse.json({ error: "یافت نشد." }, { status: 404 });
  if (!admin && page.userId !== user!.id) {
    return NextResponse.json({ error: "اجازه ندارید." }, { status: 403 });
  }
  return NextResponse.json({
    slug: page.slug,
    title: page.title,
    html: page.html,
    videoPending: page.videoPending,
    blocked: page.blocked,
  });
}

/** PATCH /api/host/[slug] — ویرایش صفحه (فقط مالک یا مدیر) */
export async function PATCH(request: NextRequest, { params }: Ctx) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 });
  }
  const user = await getCurrentUser();
  const admin = await isAdmin();
  if (!user && !admin) {
    return NextResponse.json({ error: "احراز هویت نشده است." }, { status: 401 });
  }
  const { slug } = await params;
  const page = await prisma.hostedPage.findUnique({ where: { slug } });
  if (!page) return NextResponse.json({ error: "یافت نشد." }, { status: 404 });
  if (!admin && page.userId !== user!.id) {
    return NextResponse.json({ error: "اجازه ندارید." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "بدنه نامعتبر است." }, { status: 400 });
  }
  const html = (body as { html?: unknown })?.html;
  if (typeof html !== "string" || html.length > 500_000) {
    return NextResponse.json({ error: "HTML نامعتبر است." }, { status: 400 });
  }
  await prisma.hostedPage.update({
    where: { slug },
    data: {
      html,
      videoPending: /<video[\s>]|youtube|vimeo|aparat|\.mp4|\.webm/i.test(html),
    },
  });
  return NextResponse.json({ ok: true });
}

/** DELETE /api/host/[slug] — حذف صفحه میزبانی‌شده (فقط مالک یا مدیر) */
export async function DELETE(
  request: NextRequest,
  { params }: Ctx,
) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 });
  }
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "احراز هویت نشده است." }, { status: 401 });

  const { slug } = await params;
  const page = await prisma.hostedPage.findUnique({ where: { slug } });
  if (!page) return NextResponse.json({ error: "یافت نشد." }, { status: 404 });

  if (page.userId !== user.id && user.role !== "admin") {
    return NextResponse.json({ error: "اجازه حذف ندارید." }, { status: 403 });
  }
  await prisma.hostedPage.delete({ where: { slug } });
  return NextResponse.json({ ok: true });
}