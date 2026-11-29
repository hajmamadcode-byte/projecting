import { Reveal } from "@/components/reveal";
import {
  ShieldCheck,
  Zap,
  Palette,
  Globe,
  Lock,
  LineChart,
  Sparkles,
} from "lucide-react";

const features = [
  {
    icon: Palette,
    title: "دیزاین خارق‌العاده",
    desc: "رابط کاربری لوکس با glassmorphism، گرادیان و انیمیشن‌های نرم و میکرواینتراکشن‌های حرفه‌ای.",
    span: "lg:col-span-2",
  },
  {
    icon: ShieldCheck,
    title: "امنیت سطح بانک",
    desc: "هش bcrypt، نشست JWT، محافظت CSRF و اعتبارسنجی Zod.",
  },
  {
    icon: Zap,
    title: "سرعت برق‌آسا",
    desc: "ساخته‌شده با Next.js و رندر بهینه برای تجربه‌ای بدون لگ.",
  },
  {
    icon: Globe,
    title: "فارسی و راست‌چین",
    desc: "پشتیبانی کامل RTL و فونت زیبای وزیرمتن.",
  },
  {
    icon: Lock,
    title: "احراز هویت کامل",
    desc: "ثبت‌نام و ورود با ایمیل یا موبایل، داشبورد و پروفایل.",
    span: "lg:col-span-2",
  },
  {
    icon: LineChart,
    title: "داشبورد تحلیلی",
    desc: "مدیریت پروفایل و مشاهده اطلاعات در یک نگاه.",
  },
];

export function Features() {
  return (
    <section id="features" className="mx-auto max-w-6xl px-4 py-20">
      <Reveal className="mx-auto max-w-2xl text-center">
        <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs text-muted-foreground">
          <Sparkles className="h-4 w-4 text-primary" /> چرا آرمان وب؟
        </span>
        <h2 className="mt-5 text-3xl font-black sm:text-4xl">
          امکاناتی که <span className="text-gradient">تفاوت</span> می‌سازند
        </h2>
        <p className="mt-4 text-muted-foreground">
          ترکیبی از زیبایی، امنیت و کارایی؛ مهندسی‌شده برای تجربه‌ای فراموش‌نشدنی.
        </p>
      </Reveal>

      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f, i) => (
          <Reveal key={f.title} delay={i * 0.06} className={f.span}>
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