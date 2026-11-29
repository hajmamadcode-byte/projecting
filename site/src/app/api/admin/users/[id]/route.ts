import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";
import { assertSameOrigin } from "@/lib/csrf";

/** PATCH /api/admin/users/[id] — بن/رفع‌بن و اخطار به کاربر (فقط ادمین) */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "فقط ادمین." }, { status: 403 });
  }
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 });
  }
  const { id } = await params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = {};
  }
  const input = (body ?? {}) as { banned?: boolean; vip?: boolean; warning?: string | null };
  const data: { banned?: boolean; vip?: boolean; warning?: string | null } = {};
  if (typeof input.banned === "boolean") data.banned = input.banned;
  if (typeof input.vip === "boolean") data.vip = input.vip;
  if (input.warning === null || typeof input.warning === "string") {
    data.warning = input.warning === null ? null : input.warning.trim().slice(0, 500) || null;
  }
  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "تغییری ارسال نشده." }, { status: 400 });
  }
  const user = await prisma.user.update({ where: { id }, data });
  return NextResponse.json({
    ok: true,
    user: { id: user.id, banned: user.banned, vip: user.vip, warning: user.warning },
  });
}