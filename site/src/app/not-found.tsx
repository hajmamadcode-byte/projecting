import Link from "next/link";
import { Home, ArrowLeft, Sparkles } from "lucide-react";

/** صفحه ۴۰۴ سفارشی */
export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 text-center">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-1/3 h-80 w-80 -translate-x-1/2 rounded-full bg-primary/25 blur-[120px] animate-aurora" />
        <div className="absolute bottom-1/4 left-1/3 h-72 w-72 rounded-full bg-accent/20 blur-[120px] animate-aurora [animation-delay:-8s]" />
      </div>

      <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs text-muted-foreground">
        <Sparkles className="h-4 w-4 text-primary" /> خطای ۴۰۴
      </span>

      <p className="mt-6 text-8xl font-black text-gradient sm:text-9xl">۴۰۴</p>
      <h1 className="mt-4 text-2xl font-black sm:text-3xl">
        این صفحه در کهکشان گم شده!
      </h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        صفحه‌ای که دنبالش بودید پیدا نشد. ممکن است جابه‌جا شده یا هرگز وجود نداشته
        باشد.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex h-12 items-center gap-2 rounded-full bg-gradient-to-l from-primary to-accent px-6 font-medium text-white shadow-lg shadow-primary/25 transition hover:scale-105"
        >
          <Home className="h-5 w-5" /> صفحه اصلی
        </Link>
        <Link
          href="/dashboard/tickets"
          className="inline-flex h-12 items-center gap-2 rounded-full border border-border px-6 font-medium text-foreground transition hover:border-primary hover:text-primary"
        >
          تیکت و پشتیبانی <ArrowLeft className="h-5 w-5" />
        </Link>
      </div>
    </div>
  );
}