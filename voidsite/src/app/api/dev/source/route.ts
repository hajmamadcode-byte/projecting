import { NextResponse } from "next/server";
import { hasDevAccess } from "@/lib/dev-auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/dev/source — دریافت ZIP سورس آپلودشده (فقط با دسترسی معتبر) */
export async function GET() {
  if (!(await hasDevAccess())) {
    return NextResponse.json({ error: "ابتدا وارد شوید." }, { status: 401 });
  }

  const rec = await prisma.devUpload.findFirst({ orderBy: { createdAt: "desc" } });
  if (!rec) {
    return NextResponse.json({ error: "هنوز فایلی آپلود نشده است." }, { status: 404 });
  }

  const data = Buffer.from(rec.data);
  const safeName = rec.name.replace(/["\r\n]/g, "");

  return new NextResponse(new Uint8Array(data), {
    status: 200,
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${safeName}"`,
      "Content-Length": String(data.byteLength),
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
