import type { Metadata } from "next";
import { Reveal } from "@/components/reveal";
import { Rocket, Target, Heart, Users } from "lucide-react";

export const metadata: Metadata = { title: "درباره ما" };

const values = [
  { icon: Rocket, title: "نوآوری", desc: "همیشه یک قدم جلوتر از تکنولوژی روز حرکت می‌کنیم." },
  { icon: Target, title: "دقت", desc: "جزئیات برای ما مهم است؛ چون تجربه کاربران از همین جزئیات ساخته می‌شود." },
  { icon: Heart, title: "عشق به محصول", desc: "محصولی می‌سازیم که خودمان عاشق استفاده از آن باشیم." },
  { icon: Users, title: "کاربرمحوری", desc: "هر تصمیم ما با گوش دادن به کاربران شکل می‌گیرد." },
];

const team = [
  { name: "امیر رضایی", role: "بنیان‌گذار و مدیرعامل" },
  { name: "سارا محمدی", role: "مدیر فنی" },
  { name: "نگار احمدی", role: "طراح ارشد UI/UX" },
  { name: "حسین کریمی", role: "توسعه‌دهنده بک‌اند" },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4">
      <Reveal className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-black sm:text-5xl">
          داستان <span className="text-gradient">آرمان وب</span>
        </h1>
        <p className="mt-5 text-muted-foreground">
          ما باور داریم وب فارسی لایق بهترین‌هاست. آرمان وب زاده شد تا استانداردهای
          طراحی و تکنولوژی را در وب فارسی بالا ببرد.
        </p>
      </Reveal>

      <Reveal className="mt-14 grid gap-4 sm:grid-cols-2">
        {values.map((v) => (
          <div key={v.title} className="glass rounded-3xl p-6">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/12 text-primary">
              <v.icon className="h-6 w-6" />
            </span>
            <h3 className="mt-4 text-lg font-bold">{v.title}</h3>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">{v.desc}</p>
          </div>
        ))}
      </Reveal>

      <Reveal className="mt-16">
        <h2 className="text-center text-2xl font-black sm:text-3xl">
          تیم <span className="text-gradient">آرمان وب</span>
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((m) => (
            <div key={m.name} className="glass rounded-3xl p-6 text-center">
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-primary to-accent text-2xl font-black text-white">
                {m.name.charAt(0)}
              </span>
              <p className="mt-4 font-bold">{m.name}</p>
              <p className="text-xs text-muted-foreground">{m.role}</p>
            </div>
          ))}
        </div>
      </Reveal>
    </div>
  );
}