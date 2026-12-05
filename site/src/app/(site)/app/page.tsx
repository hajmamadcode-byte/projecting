"use client";

import { useEffect } from "react";
import { Download, Smartphone, ShieldCheck, Wifi } from "lucide-react";

const APK_URL = "/app/arman-web.apk";
const APK_NAME = "arman-web.apk";

export default function AppDownloadPage() {
  useEffect(() => {
    const a = document.createElement("a");
    a.href = APK_URL;
    a.download = APK_NAME;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }, []);

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <div className="glass rounded-4xl p-8 text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-primary to-accent text-white shadow-lg shadow-primary/30">
          <Smartphone className="h-8 w-8" />
        </span>
        <h1 className="mt-5 text-2xl font-black">
          اپلیکیشن <span className="text-gradient">آرمان وب</span>
        </h1>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">
          نسخه اندروید؛ بدون مرورگر، بدون تب اضافه. فقط آرمان وب و لینک‌هایش، با
          تنها نیاز به اینترنت.
        </p>

        <div className="mt-6 flex flex-col items-center gap-3">
          <a
            href={APK_URL}
            download={APK_NAME}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-l from-primary to-accent px-6 font-medium text-white shadow-lg shadow-primary/25 transition hover:scale-[1.02]"
          >
            <Download className="h-5 w-5" />
            دانلود APK
          </a>
          <span className="text-xs text-muted-foreground">
            اگر دانلود خودکار شروع نشد، دکمه بالا را بزنید.
          </span>
        </div>

        <ul className="mt-8 grid gap-3 text-right">
          <li className="flex items-center gap-3 rounded-2xl border border-border/50 bg-background/30 p-3 text-sm">
            <Wifi className="h-4 w-4 text-primary" />
            فقط اینترنت لازم است؛ بدون وابستگی به سرویس دیگر.
          </li>
          <li className="flex items-center gap-3 rounded-2xl border border-border/50 bg-background/30 p-3 text-sm">
            <ShieldCheck className="h-4 w-4 text-primary" />
            اجرای امن WebView با دسترسی محدود.
          </li>
          <li className="flex items-center gap-3 rounded-2xl border border-border/50 bg-background/30 p-3 text-sm">
            <Smartphone className="h-4 w-4 text-primary" />
            نمایش تمام‌صفحه، بدون نوار مرورگر.
          </li>
        </ul>

        <p className="mt-6 text-xs text-muted-foreground">
          برای نصب، پس از دانلود فایل را باز کنید و «نصب از منابع ناشناس» را
          Allow کنید.
        </p>
      </div>
    </div>
  );
}