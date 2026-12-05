import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { assertSameOrigin } from "@/lib/csrf";
import { guard } from "@/lib/guard";
import { rateKey } from "@/lib/security";
import { z } from "zod";

const ratingSchema = z.object({
  stars: z.coerce.number().int().min(1).max(5),
});

/** GET /api/rating — میانگین و تعداد امتیازات (عمومی) */
export async function GET() {
  const agg = await prisma.rating.aggregate({
    _avg: { stars: true },
    _count: { stars: true },
  });
  const average = agg._avg.stars ?? 0;
  const count = agg._count.stars ?? 0;
  return NextResponse.json({
    average: Math.round(average * 10) / 10,
    count,
  });
}

/** POST /api/rating — ثبت/ویرایش امتیاز کاربر (۱ تا ۵) */
export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 });
  }
  const blocked = guard(request, "rating", 10, 60 * 60_000);
  if (blocked) return blocked;

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "احراز هویت نشده است." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "بدنه نامعتبر است." }, { status: 400 });
  }

  const parsed = ratingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "امتیاز باید بین ۱ تا ۵ باشد." }, { status: 400 });
  }

  await prisma.rating.upsert({
    where: { userId: user.id },
    create: { userId: user.id, stars: parsed.data.stars },
    update: { stars: parsed.data.stars },
  });

  return NextResponse.json({ ok: true });
}