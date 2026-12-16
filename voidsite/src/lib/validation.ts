import { z } from "zod";

/** نام کاربری ماینکرفت: ۳ تا ۱۶ کاراکتر، حروف/عدد/زیرخط */
export const usernameSchema = z
  .string()
  .trim()
  .min(3, "نام کاربری باید حداقل ۳ کاراکتر باشد")
  .max(16, "نام کاربری باید حداکثر ۱۶ کاراکتر باشد")
  .regex(/^[A-Za-z0-9_]+$/, "نام کاربری فقط می‌تواند شامل حروف انگلیسی، عدد و _ باشد");

export const passwordSchema = z
  .string()
  .min(8, "رمز عبور باید حداقل ۸ کاراکتر باشد")
  .max(72, "رمز عبور بیش از حد طولانی است");

export const registerSchema = z.object({
  username: usernameSchema,
  email: z
    .string()
    .trim()
    .email("ایمیل وارد شده معتبر نیست")
    .optional()
    .or(z.literal("")),
  password: passwordSchema,
});

export const loginSchema = z.object({
  username: z.string().trim().min(1, "نام کاربری الزامی است"),
  password: z.string().min(1, "رمز عبور الزامی است"),
});

export const ticketCreateSchema = z.object({
  subject: z.string().trim().min(3, "موضوع تیکت کوتاه است").max(120),
  message: z.string().trim().min(3, "متن تیکت کوتاه است").max(4000),
  image: z.string().max(15_000_000).optional(),
});

export const ticketReplySchema = z.object({
  message: z.string().trim().min(1, "متن پیام خالی است").max(4000),
  image: z.string().max(15_000_000).optional(),
});

const safeWebUrl = z.string().trim().url().max(2000).refine((value) => {
  try {
    const protocol = new URL(value).protocol;
    return protocol === "https:" || protocol === "http:";
  } catch {
    return false;
  }
}, "لینک باید با http یا https شروع شود");

export const productSchema = z.object({
  name: z.string().trim().min(1, "نام محصول الزامی است").max(120),
  description: z.string().trim().max(1000).default(""),
  price: z.coerce.number().int().min(0, "قیمت نامعتبر است"),
  imageUrl: z.union([z.literal(""), safeWebUrl]).default(""),
  purchaseUrl: safeWebUrl,
  active: z.coerce.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
});

export const settingsSchema = z.object({
  server_ip: z.string().trim().max(253).optional(),
  server_name: z.string().trim().max(80).optional(),
  hero_title: z.string().trim().max(160).optional(),
  hero_subtitle: z.string().trim().max(500).optional(),
  motd: z.string().trim().max(300).optional(),
  hero_bg_url: z.union([z.literal(""), safeWebUrl]).optional(),
  player_count_fallback: z.string().trim().max(10).optional(),
  features_json: z.string().max(20000).optional(),
  logo_url: z.union([z.literal(""), safeWebUrl]).optional(),
  favicon_url: z.union([z.literal(""), safeWebUrl]).optional(),
});
