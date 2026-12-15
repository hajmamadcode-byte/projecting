import { NextResponse } from "next/server";
import { hasDevAccess } from "@/lib/dev-auth";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_SIZE = 10 * 1024 * 1024; // حداکثر ۱۰ مگابایت

/** POST /api/dev/upload — آپلود ZIP سورس‌کد اصلاح‌شده (فقط با دسترسی معتبر)؛ نسخه قبلی جایگزین می‌شود */
export async function POST(req: Request) {
  if (!(await hasDevAccess())) {
    return NextResponse.json({ error: "ابتدا وارد شوید." }, { status: 401 });
  }

  let file: File | null = null;
  try {
    const form = await req.formData();
    const f = form.get("file");
    if (f instanceof File) file = f;
  } catch {
    return NextResponse.json({ error: "ارسال فایل نامعتبر بود." }, { status: 400 });
  }

  if (!file) {
    return NextResponse.json({ error: "فایلی انتخاب نشده است." }, { status: 400 });
  }
  if (!file.name.toLowerCase().endsWith(".zip")) {
    return NextResponse.json({ error: "فقط فایل ZIP پذیرفته می‌شود." }, { status: 400 });
  }
  if (file.size === 0) {
    return NextResponse.json({ error: "فایل انتخاب‌شده خالی است." }, { status: 400 });
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json(
      { error: "حجم فایل بیشتر از حد مجاز (۱۰ مگابایت) است." },
      { status: 413 },
    );
  }

  const buf = Buffer.from(await file.arrayBuffer());
  // سربرگ ZIP:‏ PK
  if (!(buf[0] === 0x50 && buf[1] === 0x4b)) {
    return NextResponse.json({ error: "فایل انتخاب‌شده ZIP معتبر نیست." }, { status: 400 });
  }

  const saved = await prisma.$transaction(async (tx) => {
    await tx.devUpload.deleteMany();
    return tx.devUpload.create({
      data: { name: file.name, size: buf.byteLength, data: buf },
    });
  });

  return NextResponse.json({
    ok: true,
    name: saved.name,
    size: saved.size,
    uploadedAt: saved.createdAt.toISOString(),
  });
}
