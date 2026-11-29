import { Reveal } from "@/components/reveal";
import { PenLine, Rocket, Link2 } from "lucide-react";

const steps = [
  {
    icon: PenLine,
    title: "بنویس",
    desc: "کد HTML یا پروژه چندفایلی‌ات را در ویرایشگر حرفه‌ای بنویس یا آپلود کن.",
  },
  {
    icon: Rocket,
    title: "منتشر کن",
    desc: "با یک کلیک، آرمان وب پروژه‌ات را روی سرور اجرا و منتشر می‌کند.",
  },
  {
    icon: Link2,
    title: "لینک بگیر",
    desc: "همان لحظه یک لینک عمومی رایگان تحویل بگیر و با همه به اشتراک بگذار.",
  },
];

export function HowItWorks() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20">
      <Reveal className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-black sm:text-4xl">
          سه قدم تا <span className="text-gradient">انتشار</span>
        </h2>
        <p className="mt-4 text-muted-foreground">
          از ایده تا لینک عمومی، فقط چند ثانیه.
        </p>
      </Reveal>

      <div className="relative mt-12 grid gap-5 md:grid-cols-3">
        {/* خط اتصال */}
        <div className="pointer-events-none absolute inset-x-0 top-11 hidden h-px bg-gradient-to-l from-transparent via-primary/40 to-transparent md:block" />
        {steps.map((s, i) => (
          <Reveal key={s.title} delay={i * 0.1}>
            <div className="glass relative h-full rounded-3xl p-7 text-center transition-all duration-300 hover:-translate-y-1 hover:border-primary/40">
              <span className="relative mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-primary to-accent text-white shadow-lg shadow-primary/30">
                <s.icon className="h-7 w-7" />
                <span className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-gold text-xs font-black text-black">
                  {["۱", "۲", "۳"][i]}
                </span>
              </span>
              <h3 className="mt-5 text-lg font-bold">{s.title}</h3>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">{s.desc}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}