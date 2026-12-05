import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { hostSchema } from "@/lib/validation";
import { assertSameOrigin } from "@/lib/csrf";
import { randomSlug } from "@/lib/utils";
import { containsVideo } from "@/lib/video";
import { guard } from "@/lib/guard";
import { normalizeDomain } from "@/lib/security";
import { domainTaken } from "@/lib/custom-domain";

/** ساخت لینک عمومی بر اساس هدرهای واقعی (پشت تونل/پراکسی) */
function publicBase(request: NextRequest): string {
  const proto = request.headers.get("x-forwarded-proto") ?? "https";
  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "localhost:3000";
  return `${proto}://${host}`;
}

/** POST /api/host — میزبانی یک صفحه HTML و بازگرداندن لینک عمومی */
export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 });
  }
  const blocked = guard(request, "host", 30, 60 * 60_000);
  if (blocked) return blocked;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "بدنه درخواست نامعتبر است." }, { status: 400 });
  }

  const parsed = hostSchema.safeParse(body);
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

  // دامنه اختصاصی VIP
  let customDomain: string | null = null;
  const rawDomain = parsed.data.customDomain?.trim();
  if (rawDomain) {
    if (!user?.vip) {
      return NextResponse.json(
        { error: "دامنه اختصاصی فقط مخصوص کاربران VIP است." },
        { status: 403 },
      );
    }
    const domain = normalizeDomain(rawDomain);
    if (await domainTaken(domain)) {
      return NextResponse.json({ error: "این دامنه قبلاً ثبت شده است." }, { status: 409 });
    }
    customDomain = domain;
  }

  // ساخت اسلاگ یکتا (در صورت تصادم احتمالی دوباره تلاش می‌کنیم)
  let slug = randomSlug();
  for (let i = 0; i < 5; i++) {
    const exists = await prisma.hostedPage.findUnique({ where: { slug } });
    if (!exists) break;
    slug = randomSlug();
  }

  const page = await prisma.hostedPage.create({
    data: {
      slug,
      title: parsed.data.title.trim(),
      html: parsed.data.html,
      userId: user?.id ?? null,
      videoPending: containsVideo(parsed.data.html),
      vipSlug,
      customDomain,
    },
    select: { slug: true, title: true, createdAt: true, videoPending: true, vipSlug: true, customDomain: true },
  });

  const base = publicBase(request);
  return NextResponse.json(
    {
      ok: true,
      slug: page.slug,
      title: page.title,
      path: `/host/${page.slug}`,
      url: `${base}/host/${page.slug}`,
      vipUrl: page.vipSlug ? `${base}/vip/${page.vipSlug}` : null,
      customUrl: page.customDomain ? `https://${page.customDomain}` : null,
      videoPending: page.videoPending,
    },
    { status: 201 },
  );
}