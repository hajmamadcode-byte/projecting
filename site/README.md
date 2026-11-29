# آرمان وب — وب‌سایت فارسی مدرن و فول‌استک

یک وب‌سایت فارسی، راست‌چین (RTL)، مدرن و دیزاین‌محور با Next.js 16 (App Router) و
TypeScript. شامل سیستم احراز هویت کامل، داشبورد کاربری، دیتابیس SQLite و
طراحی لوکس با انیمیشن‌های نرم.

## ✨ امکانات

- طراحی لوکس و مدرن با **Glassmorphism**، گرادیان، پارالاکس و انیمیشن‌های Framer Motion
- **راست‌چین کامل** + فونت فارسی **وزیرمتن**
- **تم روشن/تاریک** با سوییچ و ذخیره خودکار
- ریسپانسیو کامل (موبایل / تبلت / دسکتاپ)
- احراز هویت کامل: ثبت‌نام/ورود با ایمیل یا موبایل، خروج امن
- هش رمز با **bcrypt** و مدیریت نشست با **JWT** (jose) در کوکی امن `httpOnly`
- اعتبارسنجی فرم‌ها با **Zod** و پیام خطای فارسی
- داشبورد کاربری + ویرایش پروفایل
- فرم تماس (ذخیره در دیتابیس)
- صفحات درباره ما، تماس با ما، قوانین و حریم خصوصی، ۴۰۴ سفارشی
- امنیت: محافظت **CSRF**، کوکی امن، پیام خطای یکسان برای جلوگیری از User Enumeration

## 🧱 ساختار پروژه

```
site/
├── prisma/
│   ├── schema.prisma        مدل‌های User و ContactMessage (SQLite)
│   ├── dev.db               دیتابیس (پس از db:push ساخته می‌شود)
│   └── seed.mjs             ساخت کاربران نمونه
├── src/
│   ├── app/
│   │   ├── layout.tsx        روت‌لایوت: فونت، RTL، تم
│   │   ├── globals.css       توکن‌های رنگ، Utilities، کی‌فریم‌ها
│   │   ├── not-found.tsx      صفحه ۴۰۴ سفارشی
│   │   ├── (site)/           صفحات عمومی (با نوار بالا و فوتر)
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx      صفحه اصلی
│   │   │   ├── about/        درباره ما
│   │   │   ├── contact/      تماس با ما
│   │   │   └── legal/        قوانین و حریم خصوصی
│   │   ├── (auth)/           صفحات احراز هویت (چیدمان مینیمال)
│   │   │   ├── layout.tsx
│   │   │   ├── login/        ورود
│   │   │   └── register/     ثبت‌نام
│   │   ├── dashboard/        داشبورد محافظت‌شده
│   │   │   ├── layout.tsx    بررسی نشست + ریدایرکت
│   │   │   ├── page.tsx      پیش‌خوان
│   │   │   └── settings/     ویرایش پروفایل
│   │   └── api/
│   │       ├── auth/         register | login | logout
│   │       ├── profile/      GET | PATCH
│   │       └── contact/      POST
│   ├── components/
│   │   ├── ui/               button, input (پرimitive)
│   │   ├── auth/             فرم‌های ورود/ثبت‌نام
│   │   ├── dashboard/        shell (سایدبار) + فرم پروفایل
│   │   ├── sections/         hero, features, stats, testimonials, cta, logo-cloud
│   │   ├── navbar.tsx, footer.tsx, theme-toggle.tsx, theme-provider.tsx
│   │   ├── reveal.tsx        انیمیشن ظاهرشدن هنگام اسکرول
│   │   └── contact-form.tsx
│   └── lib/
│       ├── prisma.ts         کلاینت Prisma (singleton)
│       ├── auth.ts           هش/توکن/کوکی/نشست
│       ├── validation.ts     شِماهای Zod
│       ├── csrf.ts           محافظت CSRF
│       └── utils.ts          توابع کمکی (cn، ارقام فارسی، تاریخ)
├── .env                      متغیرهای محیطی (این فایل را بسازید)
├── .env.example              نمونه
├── next.config.ts            اتصال Tailwind v4 به Turbopack
└── package.json
```

## 🚀 نصب و اجرا (قدم‌به‌قدم)

> نیازمندی: Node.js 20.9+ و npm.

```bash
# ۱) ورود به پوشه پروژه
cd site

# ۲) نصب وابستگی‌ها
npm install

# ۳) ساخت فایل محیطی
cp .env.example .env        # سپس AUTH_SECRET را یک مقدار تصادفی بلند بگذارید

# ۴) ساخت دیتابیس و کلاینت Prisma
npm run db:push

# ۵) (اختیاری) ساخت کاربران نمونه
npm run db:seed

# ۶) اجرای حالت توسعه
npm run dev                 # http://localhost:3000
```

### اجرای production

```bash
npm run build
npm run start
```

## 🔑 متغیرهای محیطی (.env)

| متغیر | توضیح |
|---|---|
| `DATABASE_URL` | آدرس دیتابیس SQLite (پیش‌فرض `file:./dev.db`) |
| `AUTH_SECRET` | کلید مخفی امضای JWT — **حداقل ۳۲ کاراکتر** و در production حتماً تغییر کند |
| `NEXT_PUBLIC_SITE_URL` | آدرس عمومی سایت |

ساخت یک کلید تصادفی:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

## 👤 حساب‌های نمونه (پس از seed)

| نقش | ایمیل | رمز |
|---|---|---|
| مدیر | `admin@arman.web` | `Admin12345` |
| کاربر | `sara@example.com` | `Sara12345` |

## ☁️ ساخت سایت (دو روش: ساده و حرفه‌ای)

از منوی «ساخت سایت» (`/create`) دو گزینه در دسترس است:

### ۱) ساده — HTML به لینک (`/host`)
کد HTML را وارد میکنی، آرمان وب آن را روی سرور اجرا و منتشر میکند.

- فرم: `src/components/host-form.tsx` + صفحه `src/app/(site)/host/page.tsx`
- API: `POST /api/host` (ذخیره در مدل `HostedPage`)
- سرو صفحه: `GET /host/[slug]`
- نمونه لینک: `https://<دامنه>/host/<slug>`

### ۲) حرفه‌ای — پروژه چندفایلی (`/builder`)
ویرایشگر حرفه‌ای شبیه VS Code با هایلایت Prism (بدون نیاز به اینترنت)، شماره خط،
تب‌ها، اکسپلورر فایل، جستجو در فایل، قالب‌های آماده، پیش‌نمایش زنده و نوار وضعیت.

- صفحه: `src/app/(site)/builder/page.tsx` + `src/components/builder/*`
- ویرایشگر: `src/components/builder/editor.tsx` (textarea + هایلایت Prism)
- API: `POST /api/build` (ذخیره در مدل `SiteProject` با JSON فایل‌ها)
- سرو پروژه: `GET /b/[slug]/**` (خروجی بر اساس پسوند فایل)
- مدیریت: `/dashboard/sites` (مشاهده/بازکردن/حذف) + `DELETE /api/build/[slug]` و `DELETE /api/host/[slug]`
- نمونه لینک: `https://<دامنه>/b/<slug>`

## 🌐 دسترسی از راه دور (لینک عمومی)

سایت روی پورت ۳۰۰۰ اجرا میشود. برای دسترسی عمومی از هرجای دنیا بدون راهاندازی
محلی، از یک تونل Cloudflare استفاده شده است:

```bash
# دانلود cloudflared (لینوکس amd64)
curl -fsSL -o cloudflared \
  https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64
chmod +x cloudflared

# اجرای تونل به پورت ۳۰۰۰
./cloudflared tunnel --url http://localhost:3000
```

خروجی یک آدرس `https://xxxx.trycloudflare.com` می‌دهد که از هرجای دنیا قابل
دسترسی است. (این تونل‌های بدون حساب، تضمین آپ‌تایم ندارند و برای production باید
از named tunnel استفاده کنید.)

## 🔒 نکات امنیتی

- رمزها با bcrypt (cost=12) هش می‌شوند؛ هرگز به‌صورت خام ذخیره نمی‌شوند.
- نشست با JWT در کوکی `httpOnly` + `SameSite=Lax` + `secure` در production.
- محافظت CSRF با بررسی `Origin` در تمام APIهای تغییردهنده وضعیت.
- پیام خطای یکسان در ورود برای جلوگیری از افشای وجود کاربر.
- اعتبارسنجی کامل ورودی‌ها با Zod در سمت سرور.

## 🧪 اسکریپت‌های مفید

| دستور | کار |
|---|---|
| `npm run dev` | اجرای توسعه |
| `npm run build` | بیلد production |
| `npm run start` | اجرای production |
| `npm run db:push` | همگام‌سازی دیتابیس |
| `npm run db:seed` | ساخت کاربران نمونه |
| `npm run db:reset` | ریست دیتابیس + seed |