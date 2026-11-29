# projecting — Arman Web (آرمان وب)

همه‌چیز زیر یک نام است: **آرمان وب**. نسخهٔ اصلی و تنها نسخهٔ فعال، سایت `site/` است که روی Vercel اجرا می‌شود:

- `site/` — سایت اصلی آرمان وب (Next.js): ساخت سایت، زمین بازی کد، میزبانی PHP (اجرای PHP در مرورگر با php-wasm) و داشبورد.

از این به بعد همهٔ قابلیت‌ها به همین سایت اضافه می‌شوند.

---

# projecting — Server Builder

سازنده سرور: یک اپلیکیشن دسکتاپ جاوا (JavaFX) برای میزبانی فایل و پیام‌رسان زنده روی دستگاه خودت.

## ساختار

```
pm1/
├── pom.xml                  وابستگی‌ها و پلاگین‌های Maven
├── build.bat                ساخت jar و اینستالر ویندوز با jpackage
└── src/
    ├── main/java/com/serverbuilder/
    │   ├── Main.java            پوسته برنامه: سایدبار، ناوبری، Toast، System Tray
    │   ├── AppContext.java      سرویس‌ها، صف کار پس‌زمینه و state قابل مشاهده
    │   ├── server/              HttpServerManager، WebSocketManager، TunnelManager (ngrok)، QRCodeGenerator
    │   ├── messenger/           منطق چت روی WebSocket
    │   ├── db/DatabaseManager   SQLite: تنظیمات، تاریخچه، پیام‌ها
    │   ├── utils/               Logger، NetworkUtils
    │   └── ui/                  DashboardView، ServerView، MessengerView، SettingsView، Components
    └── main/resources/          css/styles.css، html/chat.html، فونت وزیرمتن
```

## اجرا

```bash
cd pm1
mvn javafx:run               # اجرا در حالت توسعه
mvn package                  # ساخت target/server-builder-1.0.0.jar + target/lib
java -jar target/server-builder-1.0.0.jar
```

روی ویندوز: `build.bat` برای jar و `build.bat image` برای نسخهٔ پرتابل؛ بدون آرگومان اینستالر EXE می‌سازد (نیازمند WiX Toolset 3.14).

## تست

```bash
cd pm1 && mvn test
```

تست‌ها پوشش می‌دهند: جلوگیری از path traversal و symlink، ماندگاری SQLite و جداسازی اتاق‌ها،
سرو فایل و دانلود، و مسیر کامل WebSocket (history، آپلود فایل با ticket، rate limit).

## داده‌ها

همه‌چیز در `~/.serverbuilder` ذخیره می‌شود (قابل تغییر با `-Dserverbuilder.data=...`):
دیتابیس `server-builder.db` و پوشهٔ `uploads`.
