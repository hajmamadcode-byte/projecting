import { Reveal } from "@/components/reveal";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function CTA() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20">
      <Reveal>
        <div className="relative overflow-hidden rounded-4xl bg-gradient-to-l from-primary via-accent to-primary p-10 text-center text-white sm:p-16">
          {/* بلاب‌های نورانی */}
          <div className="pointer-events-none absolute -right-10 -top-10 h-64 w-64 rounded-full bg-white/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 -left-10 h-72 w-72 rounded-full bg-black/20 blur-3xl" />

          <h2 className="relative text-3xl font-black sm:text-4xl">
            همین حالا به آرمان وب بپیوندید
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-white/85">
            ثبت‌نام رایگان است. در کمتر از یک دقیقه حساب بسازید و دنیای جدیدی از
            امکانات را تجربه کنید.
          </p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/register"
              className="group inline-flex h-14 items-center justify-center gap-2 rounded-full bg-white px-8 text-base font-bold text-primary shadow-xl transition-all hover:scale-105 active:scale-95"
            >
              شروع رایگان
              <ArrowLeft className="h-5 w-5 transition-transform group-hover:-translate-x-1" />
            </Link>
            <Link
              href="/login"
              className="inline-flex h-14 items-center justify-center rounded-full border border-white/40 px-8 text-base font-medium text-white transition-all hover:bg-white/10"
            >
              ورود به حساب
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}