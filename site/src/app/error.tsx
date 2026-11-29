"use client";

import { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

/** مرز خطای سراسری — نمایش خطا با دکمه تلاش مجدد */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // در production می‌توان خطا را به سرویس لاگ ارسال کرد
    console.error(error);
  }, [error]);

  return (
    <div className="grid min-h-screen place-items-center px-4">
      <div className="glass max-w-md rounded-4xl p-8 text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-red-500/12 text-red-500">
          <AlertTriangle className="h-8 w-8" />
        </span>
        <h1 className="mt-5 text-xl font-black">مشکلی پیش آمد</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          یک خطای غیرمنتظره رخ داد. لطفاً دوباره تلاش کنید.
        </p>
        <button
          onClick={reset}
          className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-gradient-to-l from-primary to-accent px-6 font-medium text-white transition hover:scale-105"
        >
          <RotateCcw className="h-5 w-5" /> تلاش مجدد
        </button>
      </div>
    </div>
  );
}