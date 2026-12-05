import { z } from "zod";

/* الگوهای اعتبارسنجی با پیام‌های خطای فارسی */

const emailField = z
  .string()
  .min(1, "ایمیل الزامی است")
  .email("ایمیل وارد شده معتبر نیست");

const phoneField = z
  .string()
  .regex(/^09\d{9}$/, "شماره موبایل باید با ۰۹ شروع شده و ۱۱ رقم باشد");

const passwordField = z
  .string()
  .min(8, "رمز عبور باید حداقل ۸ کاراکتر باشد")
  .max(72, "رمز عبور نباید بیشتر از ۷۲ کاراکتر باشد")
  .regex(/[A-Za-z]/, "رمز عبور باید حداقل یک حرف داشته باشد")
  .regex(/\d/, "رمز عبور باید حداقل یک عدد داشته باشد");

export const registerSchema = z
  .object({
    name: z.string().min(2, "نام باید حداقل ۲ کاراکتر باشد").max(50, "نام بسیار طولانی است"),
    email: emailField,
    phone: z.union([phoneField, z.literal("")]).optional(),
    password: passwordField,
    confirmPassword: z.string().min(1, "تکرار رمز عبور الزامی است"),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "رمز عبور و تکرار آن یکسان نیستند",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  // identifier می‌تواند ایمیل یا شماره موبایل باشد
  identifier: z.string().min(1, "ایمیل یا شماره موبایل الزامی است"),
  password: z.string().min(1, "رمز عبور الزامی است"),
});

export const profileSchema = z.object({
  name: z.string().min(2, "نام باید حداقل ۲ کاراکتر باشد").max(50, "نام بسیار طولانی است"),
  bio: z.string().max(280, "بیوگرافی نباید بیشتر از ۲۸۰ کاراکتر باشد").optional(),
  avatar: z
    .string()
    .url("آدرس تصویر معتبر نیست")
    .or(z.literal(""))
    .optional(),
});

const slugField = z
  .string()
  .regex(
    /^[a-zA-Z0-9-]{3,30}$/,
    "لینک باید ۳ تا ۳۰ کاراکتر انگلیسی، عدد یا خط تیره باشد",
  )
  .optional();

const domainField = z
  .union([
    z
      .string()
      .trim()
      .max(253, "دامنه بسیار طولانی است")
      .regex(
        /^(?!-)[a-z0-9-]{1,63}(?<!-)(\.(?!-)[a-z0-9-]{1,63}(?<!-))+$/i,
        "دامنه معتبر نیست (مثلاً app.example.com)",
      ),
    z.literal(""),
  ])
  .optional();

export const hostSchema = z.object({
  title: z.string().min(1, "عنوان الزامی است").max(80, "عنوان بسیار طولانی است"),
  html: z
    .string()
    .min(1, "کد HTML خالی است")
    .max(500_000, "حجم کد بسیار زیاد است (حداکثر ۵۰۰ کیلوبایت)"),
  customSlug: slugField,
  customDomain: domainField,
});

const fileSchema = z.object({
  path: z
    .string()
    .min(1, "مسیر فایل الزامی است")
    .max(120, "مسیر فایل بسیار طولانی است")
    .refine((p) => !p.includes("..") && !p.startsWith("/"), "مسیر فایل نامعتبر است"),
  content: z.string().max(1_000_000, "حجم فایل بسیار زیاد است"),
});

export const buildSchema = z.object({
  name: z.string().min(1, "نام پروژه الزامی است").max(80, "نام بسیار طولانی است"),
  files: z
    .array(fileSchema)
    .min(1, "حداقل یک فایل لازم است")
    .max(50, "حداکثر ۵۰ فایل مجاز است"),
  customSlug: slugField,
  customDomain: domainField,
});

export const ticketSchema = z.object({
  subject: z.string().min(3, "موضوع باید حداقل ۳ کاراکتر باشد").max(120, "موضوع بسیار طولانی است"),
  message: z.string().min(10, "متن باید حداقل ۱۰ کاراکتر باشد").max(4000, "متن بسیار طولانی است"),
  category: z.enum(["general", "bug", "feedback"]).default("general"),
  image: z
    .string()
    .max(3_000_000, "حجم تصویر بسیار زیاد است")
    .refine((v) => v === "" || v.startsWith("data:image/") || v.startsWith("http"), "تصویر نامعتبر است")
    .optional(),
});

export const replySchema = z.object({
  message: z.string().min(2, "پاسخ نباید خالی باشد").max(4000, "پاسخ بسیار طولانی است"),
  authorName: z.string().max(60, "اسم نمایشی بسیار طولانی است").optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type HostInput = z.infer<typeof hostSchema>;
export type BuildInput = z.infer<typeof buildSchema>;