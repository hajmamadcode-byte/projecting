import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";
import { z } from "zod";

const approveSchema = z.object({
  approved: z.boolean(),
});

/** GET /api/admin/reviews — همه بازبینی‌ها (فقط ادمین) */
export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "فقط ادمین." }, { status: 403 });
  }
  const reviews = await prisma.review.findMany({
    orderBy: { createdAt: "desc" },
    include: { user: { select: { name: true, email: true } } },
  });
  return NextResponse.json({ reviews });
}

/** PATCH /api/admin/reviews/[id] — تایید/رد بازبینی (فقط ادمین) */
export async function PATCH(request: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "فقط ادمین." }, { status: 403 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "بدنه نامعتبر است." }, { status: 400 });
  }
  const parsed = approveSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "مقدار نامعتبر است." }, { status: 400 });
  }
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "شناسه لازم است." }, { status: 400 });
  }
  await prisma.review.update({
    where: { id },
    data: { approved: parsed.data.approved },
  });
  return NextResponse.json({ ok: true });
}