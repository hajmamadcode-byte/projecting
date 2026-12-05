import { Reveal } from "@/components/reveal";
import { CountUp } from "@/components/count-up";
import { getActiveUsers, getRatingStats } from "@/lib/stats";

const stats = [
  { label: "کاربر فعال" },
  { label: "میانگین امتیاز کاربران" },
  { label: "امکانات قدرتمند" },
  { label: "پشتیبانی ۲۴ ساعته" },
];

/** آمار واقعی ومحاسبه‌شده (بدون placeholder). */
export default async function Stats() {
  const [activeUsers, rating] = await Promise.all([
    getActiveUsers(),
    getRatingStats(),
  ]);

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <div className="glass grid grid-cols-2 gap-6 rounded-4xl p-8 md:grid-cols-4 md:p-10">
        {[
          { value: activeUsers, suffix: "+", label: stats[0].label },
          { value: rating.average, suffix: "/ ۵", label: stats[1].label },
          { value: 50, suffix: "+", label: stats[2].label },
          { value: 24, suffix: "ساعت", label: stats[3].label },
        ].map((s, i) => (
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