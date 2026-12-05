import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { assertSameOrigin } from "@/lib/csrf";
import { guard } from "@/lib/guard";
import { rateKey } from "@/lib/security";
import { z } from "zod";

const reviewSchema = z.object({
  content: z.string().min(3, "متن بازبینی کوتاه است").max(1000),
  rating: z.coerce.number().int().min(1).max(5).optional(),
});

/** GET /api/reviews — بازبینی‌های تاییدشده (عمومی) */
export async function GET() {
  const reviews = await prisma.review.findMany({
    where: { approved: true },
    orderBy: { createdAt: "desc" },
    take: 12,
    include: { user: { select: { name: true } } },
  });
  return NextResponse.json({ reviews });
}

/** POST /api/reviews — ثبت بازبینی توسط کاربر (در انتظار تایید) */
export async function POST(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 });
  }
  const blocked = guard(request, "review", 5, 60 * 60_000);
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

  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "متن نامعتبر است." }, { status: 400 });
  }

  await prisma.review.create({
    data: {
      userId: user.id,
      content: parsed.data.content.trim(),
      rating: parsed.data.rating ?? null,
      approved: false,
    },
  });

  return NextResponse.json({ ok: true, message: "بازبینی شما ثبت شد و بعد از تایید مدیریت نمایش داده می‌شود." });
}