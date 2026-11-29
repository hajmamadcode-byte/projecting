import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";
import { assertSameOrigin } from "@/lib/csrf";

type Ctx = { params: Promise<{ id: string }> };

function typeOf(request: NextRequest) {
  return request.nextUrl.searchParams.get("type") === "project" ? "project" : "host";
}

/** GET /api/admin/sites/[id]?type=host|project — دریافت کامل فایل/HTML (فقط ادمین) */
export async function GET(request: NextRequest, { params }: Ctx) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "فقط ادمین." }, { status: 403 });
  }
  const { id } = await params;
  const type = typeOf(request);

  if (type === "project") {
    const project = await prisma.siteProject.findUnique({ where: { id } });
    if (!project) return NextResponse.json({ error: "یافت نشد." }, { status: 404 });
    return NextResponse.json({
      type,
      id: project.id,
      name: project.name,
      slug: project.slug,
      blocked: project.blocked,
      videoPending: project.videoPending,
      files: JSON.parse(project.files) as { path: string; content: string }[],
    });
  }

  const page = await prisma.hostedPage.findUnique({ where: { id } });
  if (!page) return NextResponse.json({ error: "یافت نشد." }, { status: 404 });
  return NextResponse.json({
    type,
    id: page.id,
    name: page.title,
    slug: page.slug,
    blocked: page.blocked,
    videoPending: page.videoPending,
    html: page.html,
  });
}

/** PATCH /api/admin/sites/[id]?type=host|project — ویرایش/مسدودی (فقط ادمین) */
export async function PATCH(request: NextRequest, { params }: Ctx) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "فقط ادمین." }, { status: 403 });
  }
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 });
  }
  const { id } = await params;
  const type = typeOf(request);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = {};
  }
  const input = (body ?? {}) as {
    blocked?: boolean;
    videoPending?: boolean;
    html?: string;
    files?: { path: string; content: string }[];
  };

  const data: Record<string, unknown> = {};
  if (typeof input.blocked === "boolean") data.blocked = input.blocked;
  if (typeof input.videoPending === "boolean") data.videoPending = input.videoPending;

  if (type === "project") {
    if (Array.isArray(input.files)) {
      data.files = JSON.stringify(input.files);
      data.videoPending = input.files.some((f) => /<video[\s>]|youtube|vimeo|aparat|\.mp4|\.webm/i.test(f.content));
    }
    await prisma.siteProject.update({ where: { id }, data });
  } else {
    if (typeof input.html === "string") {
      data.html = input.html;
      data.videoPending = /<video[\s>]|youtube|vimeo|aparat|\.mp4|\.webm/i.test(input.html);
    }
    await prisma.hostedPage.update({ where: { id }, data });
  }
  return NextResponse.json({ ok: true });
}

/** DELETE /api/admin/sites/[id]?type=host|project — حذف کامل (فقط ادمین) */
export async function DELETE(request: NextRequest, { params }: Ctx) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "فقط ادمین." }, { status: 403 });
  }
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 });
  }
  const { id } = await params;
  const type = typeOf(request);

  if (type === "project") {
    await prisma.siteProject.delete({ where: { id } });
  } else {
    await prisma.hostedPage.delete({ where: { id } });
  }
  return NextResponse.json({ ok: true });
}