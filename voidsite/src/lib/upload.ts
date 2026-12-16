import { MAX_ATTACHMENT_BYTES } from "@/lib/utils";

/** Validate an actual raster image Data URL, not merely a client supplied MIME label. */
export function validateImageDataUrl(
  image: string | undefined,
): { ok: true; value: string | null } | { ok: false; error: string } {
  if (!image) return { ok: true, value: null };

  const match = /^data:image\/(png|jpeg|gif|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(image);
  if (!match) {
    return { ok: false, error: "فقط تصویر PNG، JPEG، GIF یا WebP معتبر است." };
  }

  const [, mime, base64] = match;
  const approxBytes = Math.floor((base64.length * 3) / 4) - (base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0);
  if (approxBytes > MAX_ATTACHMENT_BYTES) {
    return { ok: false, error: "حجم فایل پیوست نباید از ۱۰ مگابایت بیشتر باشد." };
  }

  const bytes = Buffer.from(base64, "base64");
  const isPng = mime === "png" && bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  const isJpeg = mime === "jpeg" && bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isGif = mime === "gif" && bytes.length >= 6 && (bytes.subarray(0, 6).toString("ascii") === "GIF87a" || bytes.subarray(0, 6).toString("ascii") === "GIF89a");
  const isWebp = mime === "webp" && bytes.length >= 12 && bytes.subarray(0, 4).toString("ascii") === "RIFF" && bytes.subarray(8, 12).toString("ascii") === "WEBP";

  if (!(isPng || isJpeg || isGif || isWebp)) {
    return { ok: false, error: "محتوای فایل با فرمت تصویر اعلام‌شده مطابقت ندارد." };
  }
  return { ok: true, value: image };
}

/** حداکثر تعداد تیکت فعال برای هر کاربر */
export const MAX_ACTIVE_TICKETS = 3;
export const ACTIVE_STATUSES = ["open", "answered"] as const;
