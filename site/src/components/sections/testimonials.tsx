import { Reveal } from "@/components/reveal";
import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    name: "سارا محمدی",
    role: "توسعه‌دهنده فرانت‌اند",
    text: "آرمان وب دقیقاً همونیه که دنبالش بودم. دیزاین فوق‌العاده، سرعت عالی و تجربه کاربری بی‌نظیر. واقعاً استاندارد رو بالا برده.",
  },
  {
    name: "امیر رضایی",
    role: "مدیر محصول",
    text: "از نظر امنیت و کیفیت کد حرف نداره. تونستیم در عرض چند روز محصولمون رو لانچ کنیم. تیم آرمان وب حرفه‌ای‌ترینه.",
  },
  {
    name: "نگار احمدی",
    role: "طراح UI/UX",
    text: "جزئیات میکرواینتراکشن‌ها و انیمیشن‌ها استادانه کار شده. هر بار که بازش می‌کنم یه چیز جدید کشف می‌کنم!",
  },
  {
    name: "حسین کریمی",
    role: "بنیان‌گذار استارتاپ",
    text: "پشتیبانی فارسی و راست‌چین کامل، دقیقاً چیزی که بازار ایران نیاز داشت. پشنهاد می‌کنم حتماً امتحانش کنید.",
  },
];

export function Testimonials() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20">
      <Reveal className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-black sm:text-4xl">
          کاربران درباره ما <span className="text-gradient">چه می‌گویند</span>
        </h2>
        <p className="mt-4 text-muted-foreground">
          هزاران کاربر راضی، هر روز به آرمان وب اعتماد می‌کنند.
        </p>
      </Reveal>

      <div className="mt-12 grid gap-5 md:grid-cols-2">
        {testimonials.map((t, i) => (
          <Reveal key={t.name} delay={i * 0.08}>
            <figure className="group glass h-full rounded-3xl p-7 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40">
              <div className="flex items-center justify-between">
                <div className="flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star
                      key={s}
                      className="h-4 w-4 fill-gold text-gold"
                    />
                  ))}
                </div>
                <Quote className="h-8 w-8 text-primary/20" />
              </div>
              <blockquote className="mt-4 text-sm leading-8 text-foreground/90">
                {t.text}
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-primary to-accent font-bold text-white">
                  {t.name.charAt(0)}
                </span>
                <div>
                  <p className="font-bold">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}