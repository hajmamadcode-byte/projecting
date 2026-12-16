import { NextResponse } from "next/server";
import { getSettings } from "@/lib/settings";

/** GET /api/settings — تنظیمات عمومی سایت (قابل دسترسی همه) */
export async function GET() {
  const settings = await getSettings();
  return NextResponse.json({ settings });
}
