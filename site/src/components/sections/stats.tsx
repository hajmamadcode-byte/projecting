import { Reveal } from "@/components/reveal";
import { CountUp } from "@/components/count-up";

const stats = [
  { value: 12000, suffix: "+", label: "کاربر فعال" },
  { value: 98, suffix: "٪", label: "رضایت کاربران" },
  { value: 50, suffix: "+", label: "امکانات قدرتمند" },
  { value: 24, suffix: "/۷", label: "پشتیبانی" },
];

export function Stats() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <div className="glass grid grid-cols-2 gap-6 rounded-4xl p-8 md:grid-cols-4 md:p-10">
        {stats.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.08} className="text-center">
            <p className="text-3xl font-black text-gradient sm:text-4xl">
              <CountUp to={s.value} suffix={s.suffix} />
            </p>
            <p className="mt-2 text-sm text-muted-foreground">{s.label}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}