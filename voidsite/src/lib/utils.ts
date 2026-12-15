/** ترکیب نام‌کلاس‌ها به‌صورت ساده */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/** فرمت اعداد به فارسی */
export function toPersianDigits(input: string | number): string {
  const persian = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  return String(input).replace(/\d/g, (d) => persian[Number(d)]);
}

/** فرمت قیمت به تومان فارسی (با جداکننده هزارگان) */
export function formatToman(amount: number): string {
  return amount.toLocaleString("fa-IR") + " تومان";
}

/** فرمت تاریخ (ISO -> YYYY/MM/DD به اعداد فارسی) */
export function formatDate(iso: string | Date): string {
  const d = typeof iso === "string" ? new Date(iso) : iso;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return toPersianDigits(`${y}/${m}/${day}`);
}

/** حداکثر حجم فایل پیوست تیکت (۱۰ مگابایت) */
export const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;
