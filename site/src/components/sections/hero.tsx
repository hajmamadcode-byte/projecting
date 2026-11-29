"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Play, ShieldCheck, Zap, Star } from "lucide-react";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
};
const item = {
  hidden: { opacity: 0, y: 24, filter: "blur(8px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export function Hero() {
  const reduce = useReducedMotion();

  return (
    <section className="relative overflow-hidden">
      {/* پس‌زمینه: گرید + بلاب‌های نورانی (Aurora) */}
      <div className="pointer-events-none absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-32 right-1/4 h-96 w-96 rounded-full bg-primary/30 blur-[120px] animate-aurora" />
        <div className="absolute top-40 left-1/4 h-80 w-80 rounded-full bg-accent/30 blur-[120px] animate-aurora [animation-delay:-6s]" />
        <div className="absolute bottom-0 left-1/2 h-72 w-72 rounded-full bg-gold/20 blur-[120px] animate-aurora [animation-delay:-12s]" />
      </div>

      <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 pb-20 pt-10 lg:grid-cols-2 lg:pt-16">
        {/* متن اصلی */}
        <motion.div variants={container} initial="hidden" animate="show">
          <motion.div variants={item}>
            <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs text-muted-foreground">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              نسخه جدید ۲.۰ منتشر شد — همین حالا امتحان کنید
            </span>
          </motion.div>

          <motion.h1
            variants={item}
            className="mt-6 text-4xl font-black leading-[1.25] tracking-tight sm:text-5xl lg:text-6xl"
          >
            تجربه‌ای <span className="text-gradient">لوکس و مدرن</span> در وب
            <br />
            که هرگز فراموش نمی‌کنید
          </motion.h1>

          <motion.p
            variants={item}
            className="mt-6 max-w-xl text-base leading-8 text-muted-foreground sm:text-lg"
          >
            آرمان وب یک پلتفرم فارسی، سریع و امن است که با جدیدترین تکنولوژی‌های
            وب ساخته شده. دیزاین چشم‌نواز، انیمیشن‌های نرم و امکانات قدرتمند —
            همه در یک جا.
          </motion.p>

          <motion.div variants={item} className="mt-9 flex flex-wrap gap-3">
            <Link
              href="/register"
              className="group inline-flex h-14 items-center justify-center gap-2 rounded-full bg-gradient-to-l from-primary via-accent to-primary bg-[length:200%_auto] px-8 text-base font-medium text-white shadow-lg shadow-primary/25 transition-all duration-300 hover:bg-[position:left] hover:shadow-primary/40 active:scale-[0.97]"
            >
              شروع رایگان
              <ArrowLeft className="h-5 w-5 transition-transform group-hover:-translate-x-1" />
            </Link>
            <Link
              href="#features"
              className="inline-flex h-14 items-center justify-center gap-2 rounded-full border border-border bg-transparent px-8 text-base font-medium text-foreground transition-all duration-300 hover:border-primary hover:bg-primary/5 hover:text-primary"
            >
              <Play className="h-5 w-5" />
              مشاهده امکانات
            </Link>
          </motion.div>

          <motion.div
            variants={item}
            className="mt-9 flex flex-wrap items-center gap-6 text-sm text-muted-foreground"
          >
            <span className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-primary" /> امنیت سطح بانک
            </span>
            <span className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-gold" /> سرعت فوق‌العاده
            </span>
            <span className="flex items-center gap-2">
              <Star className="h-5 w-5 text-accent" /> رضایت ۹۸٪ کاربران
            </span>
          </motion.div>
        </motion.div>

        {/* کارت‌های شناور (نمایش محصول) */}
        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto w-full max-w-md"
        >
          {/* هاله چرخان گرادیانی پشت کارت */}
          <div
            aria-hidden
            className="absolute -inset-6 -z-10 rounded-[2.5rem] opacity-60 blur-2xl animate-aurora"
            style={{
              background:
                "conic-gradient(from 0deg, #7c3aed, #db2777, #f59e0b, #7c3aed)",
            }}
          />
          <div className="glass glow-primary rounded-4xl p-6">
            <div className="flex items-center justify-between">
              <div className="flex gap-1.5">
                <span className="h-3 w-3 rounded-full bg-red-400" />
                <span className="h-3 w-3 rounded-full bg-amber-400" />
                <span className="h-3 w-3 rounded-full bg-emerald-400" />
              </div>
              <span className="text-xs text-muted-foreground">پیش‌نمایش زنده</span>
            </div>

            <div className="mt-6 space-y-4">
              <div className="h-3 w-2/3 rounded-full bg-gradient-to-l from-primary/60 to-accent/60" />
              <div className="h-3 w-full rounded-full bg-muted" />
              <div className="h-3 w-5/6 rounded-full bg-muted" />
              <div className="grid grid-cols-3 gap-3 pt-2">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-20 rounded-2xl bg-gradient-to-br from-primary/15 to-accent/10"
                  />
                ))}
              </div>
              <div className="h-11 w-40 rounded-full bg-gradient-to-l from-primary to-accent" />
            </div>
          </div>

          {/* کارت شناور کوچک */}
          <motion.div
            animate={reduce ? undefined : { y: [0, -14, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="glass absolute -left-6 top-16 hidden rounded-2xl px-4 py-3 shadow-xl sm:block"
          >
            <p className="text-xs text-muted-foreground">کاربران فعال</p>
            <p className="text-2xl font-black text-gradient">+۱۲٬۰۰۰</p>
          </motion.div>

          <motion.div
            animate={reduce ? undefined : { y: [0, 12, 0] }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 1,
            }}
            className="glass absolute -right-4 bottom-10 hidden rounded-2xl px-4 py-3 shadow-xl sm:block"
          >
            <p className="text-xs text-muted-foreground">امتیاز کاربران</p>
            <p className="flex items-center gap-1 text-2xl font-black text-gradient">
              ۴.۹ <Star className="h-5 w-5 text-gold" />
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}