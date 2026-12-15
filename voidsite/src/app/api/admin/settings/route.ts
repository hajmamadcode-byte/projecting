import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { assertSameOrigin } from "@/lib/csrf";
import { getSettings, setSettings } from "@/lib/settings";
import { settingsSchema } from "@/lib/validation";

/** GET /api/admin/settings — تنظیمات سایت (فقط ادمین) */
export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "فقط ادمین." }, { status: 403 });
  }
  const settings = await getSettings();
  return NextResponse.json({ settings });
}

/** PATCH /api/admin/settings — ذخیره تنظیمات (IP، متن‌ها، CMS) */
export async function PATCH(request: NextRequest) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 });
  }
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "فقط ادمین." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "بدنه نامعتبر است." }, { status: 400 });
  }
  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "ورودی نامعتبر است." },
      { status: 400 },
    );
  }

  // اعتبارسنجی JSON ویژگی‌ها
  if (parsed.data.features_json) {
    try {
      const arr = JSON.parse(parsed.data.features_json) as unknown;
      if (!Array.isArray(arr)) throw new Error("not-array");
    } catch {
      return NextResponse.json({ error: "فرمت ویژگی‌ها (JSON) نامعتبر است." }, { status: 400 });
    }
  }

  await setSettings(parsed.data);
  return NextResponse.json({ ok: true });
}
