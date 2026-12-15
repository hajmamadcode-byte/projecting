import { NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { hasDevAccess } from "@/lib/dev-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/dev/download — دانلود ZIP سورس‌کد کامل (فقط با دسترسی معتبر) */
export async function GET() {
  if (!(await hasDevAccess())) {
    return NextResponse.json({ error: "ابتدا وارد شوید." }, { status: 401 });
  }

  const filePath = path.join(process.cwd(), "private", "voidstar-source.zip");
  let data: Buffer;
  try {
    data = await readFile(filePath);
  } catch {
    return NextResponse.json({ error: "فایل سورس در سرور یافت نشد." }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(data), {
    status: 200,
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": 'attachment; filename="voidstar-source.zip"',
      "Content-Length": String(data.byteLength),
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
