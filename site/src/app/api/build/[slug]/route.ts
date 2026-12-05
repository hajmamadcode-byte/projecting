import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, isAdmin } from "@/lib/auth";
import { assertSameOrigin } from "@/lib/csrf";
import { normalizeDomain, isValidDomain } from "@/lib/security";
import { domainTaken } from "@/lib/custom-domain";

type Ctx = { params: Promise<{ slug: string }> };

/** GET /api/build/[slug] — دریافت پروژه (فقط مالک یا مدیر) */
export async function GET(_request: NextRequest, { params }: Ctx) {
  const user = await getCurrentUser();
  const admin = await isAdmin();
  if (!user && !admin) {
    return NextResponse.json({ error: "احراز هویت نشده است." }, { status: 401 });
  }
  const { slug } = await params;
  const project = await prisma.siteProject.findUnique({ where: { slug } });
  if (!project) return NextResponse.json({ error: "یافت نشد." }, { status: 404 });
  if (!admin && project.userId !== user!.id) {
    return NextResponse.json({ error: "اجازه ندارید." }, { status: 403 });
  }
  let files: { path: string; content: string }[] = [];
  try {
    files = JSON.parse(project.files) as { path: string; content: string }[];
  } catch {
    files = [];
  }
  return NextResponse.json({
    slug: project.slug,
    name: project.name,
    files,
    videoPending: project.videoPending,
    blocked: project.blocked,
    customDomain: project.customDomain,
    vip: user?.vip ?? false,
  });
}

/** PATCH /api/build/[slug] — ویرایش پروژه (فقط مالک یا مدیر) */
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
  const project = await prisma.siteProject.findUnique({ where: { slug } });
  if (!project) return NextResponse.json({ error: "یافت نشد." }, { status: 404 });
  if (!admin && project.userId !== user!.id) {
    return NextResponse.json({ error: "اجازه ندارید." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "بدنه نامعتبر است." }, { status: 400 });
  }
  const input = (body ?? {}) as {
    name?: unknown;
    files?: unknown;
    customDomain?: unknown;
  };
  const data: { name?: string; files?: string; videoPending?: boolean; customDomain?: string | null } = {};
  if (typeof input.name === "string" && input.name.trim()) data.name = input.name.trim().slice(0, 80);
  if (Array.isArray(input.files)) {
    const files = input.files as { path: string; content: string }[];
    data.files = JSON.stringify(files);
    data.videoPending = files.some((f) => /<video[\s>]|youtube|vimeo|aparat|\.mp4|\.webm/i.test(f.content));
  }
  if (typeof input.customDomain === "string") {
    const raw = input.customDomain.trim();
    if (raw === "") {
      data.customDomain = null;
    } else {
      if (!user?.vip) {
        return NextResponse.json({ error: "دامنه اختصاصی فقط مخصوص کاربران VIP است." }, { status: 403 });
      }
      const domain = normalizeDomain(raw);
      if (!isValidDomain(domain)) {
        return NextResponse.json({ error: "دامنه معتبر نیست." }, { status: 400 });
      }
      if (domain !== project.customDomain && (await domainTaken(domain))) {
        return NextResponse.json({ error: "این دامنه قبلاً ثبت شده است." }, { status: 409 });
      }
      data.customDomain = domain;
    }
  }
  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "تغییری ارسال نشده." }, { status: 400 });
  }
  await prisma.siteProject.update({ where: { slug }, data });
  return NextResponse.json({ ok: true });
}

/** DELETE /api/build/[slug] — حذف پروژه حرفه‌ای (فقط مالک یا مدیر) */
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
  const project = await prisma.siteProject.findUnique({ where: { slug } });
  if (!project) return NextResponse.json({ error: "یافت نشد." }, { status: 404 });

  if (project.userId !== user.id && user.role !== "admin") {
    return NextResponse.json({ error: "اجازه حذف ندارید." }, { status: 403 });
  }
  await prisma.siteProject.delete({ where: { slug } });
  return NextResponse.json({ ok: true });
}