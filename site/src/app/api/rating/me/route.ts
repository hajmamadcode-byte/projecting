import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { assertSameOrigin } from "@/lib/csrf";

/** GET /api/rating/me — امتیاز فعلی کاربر جاری */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "احراز هویت نشده است." }, { status: 401 });
  }
  const rating = await prisma.rating.findUnique({
    where: { userId: user.id },
    select: { stars: true },
  });
  return NextResponse.json({ stars: rating?.stars ?? null });
}

/** جلوگیری از متدهای غیرمجاز */
export async function POST(_request: NextRequest) {
  return NextResponse.json({ error: "متد مجاز نیست." }, { status: 405 });
}