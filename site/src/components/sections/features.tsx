import { Reveal } from "@/components/reveal";
import {
  ShieldCheck,
  Zap,
  Sparkles,
} from "lucide-react";

const pillars = [
  {
    icon: ShieldCheck,
    title: "امنیت",
    desc: "هش bcrypt، نشست JWT، محافظت CSRF، محدودیت نرخ درخواست و اعتبارسنجی Zod — برای محافظت از داده‌ی شما.",
  },
  {
    icon: Zap,
    title: "قدرت",
    desc: "ساخت سایت، میزبانی PHP و پایتون در مرورگر، ویرایشگر حرفه‌ای و ترمینال تعاملی — همه در یک جا.",
  },
  {
    icon: Sparkles,
    title: "مهارت",
    desc: "رابط کاربری لوکس با glassmorphism، RTL کامل، فونت وزیرمتن و داشبورد تحلیلی برای مدیریت حرفه‌ای.",
  },
];

export function Features() {
  return (
    <section id="features" className="mx-auto max-w-6xl px-4 py-20">
      <Reveal className="mx-auto max-w-2xl text-center">
        <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs text-muted-foreground">
          <Sparkles className="h-4 w-4 text-primary" /> پایه‌های آرمان وب
        </span>
        <h2 className="mt-5 text-3xl font-black sm:text-4xl">
          پایه‌هایی که <span className="text-gradient">تفاوت</span> می‌سازند
        </h2>
        <p className="mt-4 text-muted-foreground">
          امنیت، قدرت و مهارت؛ پایه‌هایی که آرمان وب را ساخته شده‌اند.
        </p>
      </Reveal>

      <div className="mt-12 grid gap-4 sm:grid-cols-1 lg:grid-cols-3">
        {pillars.map((f, i) => (
          <Reveal key={f.title} delay={i * 0.06}>
            <div className="group glass h-full rounded-3xl p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-primary/20 to-accent/15 text-primary transition-transform duration-300 group-hover:scale-110">
                <f.icon className="h-6 w-6" />
              </span>
              <h3 className="mt-5 text-lg font-bold">{f.title}</h3>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">
                {f.desc}
              </p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}