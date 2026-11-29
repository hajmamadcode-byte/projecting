import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { buildSchema } from "@/lib/validation";
import { assertSameOrigin } from "@/lib/csrf";
import { randomSlug } from "@/lib/utils";
import { containsVideo } from "@/lib/video";

function publicBase(request: NextRequest): string {
  const proto = request.headers.get("x-forwarded-proto") ?? "https";
  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "localhost:3000";
  return `${proto}://${host}`;
}

/** POST /api/build — ساخت پروژه حرفه‌ای چندفایلی و بازگرداندن لینک عمومی */
export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "بدنه درخواست نامعتبر است." }, { status: 400 });
  }

  const parsed = buildSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "اطلاعات نامعتبر است." },
      { status: 400 },
    );
  }

  const user = await getCurrentUser();

  // لینک سفارشی VIP
  let vipSlug: string | null = null;
  const custom = parsed.data.customSlug?.trim();
  if (custom) {
    if (!user?.vip) {
      return NextResponse.json(
        { error: "لینک سفارشی فقط مخصوص کاربران VIP است." },
        { status: 403 },
      );
    }
    const taken =
      (await prisma.hostedPage.findUnique({ where: { vipSlug: custom } })) ||
      (await prisma.siteProject.findUnique({ where: { vipSlug: custom } }));
    if (taken) {
      return NextResponse.json({ error: "این لینک قبلاً استفاده شده است." }, { status: 409 });
    }
    vipSlug = custom;
  }

  // اطمینان از وجود فایل ورودی (index.html یا فایل html)
  const files = parsed.data.files;
  const hasEntry = files.some((f) => /\.(html?|php)$/i.test(f.path));
  const hasVideo = files.some((f) => containsVideo(f.content));
  if (!hasEntry) {
    return NextResponse.json(
      { error: "حداقل یک فایل با پسوند html یا php لازم است." },
      { status: 400 },
    );
  }

  let slug = randomSlug();
  for (let i = 0; i < 5; i++) {
    const exists = await prisma.siteProject.findUnique({ where: { slug } });
    if (!exists) break;
    slug = randomSlug();
  }

  const project = await prisma.siteProject.create({
    data: {
      slug,
      name: parsed.data.name.trim(),
      files: JSON.stringify(files),
      userId: user?.id ?? null,
      videoPending: hasVideo,
      vipSlug,
    },
    select: { slug: true, name: true, videoPending: true, vipSlug: true },
  });

  const base = publicBase(request);
  return NextResponse.json(
    {
      ok: true,
      slug: project.slug,
      path: `/b/${project.slug}`,
      url: `${base}/b/${project.slug}`,
      vipUrl: project.vipSlug ? `${base}/vip/${project.vipSlug}` : null,
      videoPending: project.videoPending,
    },
    { status: 201 },
  );
}