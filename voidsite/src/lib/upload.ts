import { MAX_ATTACHMENT_BYTES } from "@/lib/utils";

/** اعتبارسنجی تصویر پیوست (Data URL) — حداکثر ۱۰ مگابایت، فقط تصویر */
export function validateImageDataUrl(
  image: string | undefined,
): { ok: true; value: string | null } | { ok: false; error: string } {
  if (!image) return { ok: true, value: null };
  if (!image.startsWith("data:image/")) {
    return { ok: false, error: "فایل پیوست باید تصویر باشد." };
  }
  const comma = image.indexOf(",");
  if (comma < 0) return { ok: false, error: "فایل پیوست نامعتبر است." };
  const base64 = image.slice(comma + 1);
  // حجم تقریبی بایت: هر ۴ کاراکتر base64 ≈ ۳ بایت
  const approxBytes = Math.floor((base64.length * 3) / 4);
  if (approxBytes > MAX_ATTACHMENT_BYTES) {
    return { ok: false, error: "حجم فایل پیوست نباید از ۱۰ مگابایت بیشتر باشد." };
  }
  return { ok: true, value: image };
}

/** حداکثر تعداد تیکت فعال برای هر کاربر */
export const MAX_ACTIVE_TICKETS = 3;
export const ACTIVE_STATUSES = ["open", "answered"] as const;
