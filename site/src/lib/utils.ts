/** ترکیب نام‌کلاس‌ها به‌صورت ساده (بدون وابستگی خارجی) */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/** فرمت اعداد به فارسی */
export function toPersianDigits(input: string | number): string {
  const persian = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  return String(input).replace(/\d/g, (d) => persian[Number(d)]);
}

/** فرمت تاریخ شمسی ساده (ISO -> YYYY/MM/DD) */
export function formatDate(iso: string | Date): string {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return toPersianDigits(`${y}/${m}/${day}`);
}

/** ساخت یک اسلاگ یکتای کوتاه برای لینک میزبانی */
export function randomSlug(len = 8): string {
  const alphabet = "abcdefghijkmnpqrstuvwxyz23456789";
  let out = "";
  const bytes = new Uint8Array(len);
  crypto.getRandomValues(bytes);
  for (let i = 0; i < len; i++) {
    out += alphabet[bytes[i] % alphabet.length];
  }
  return out;
}