import { Reveal } from "@/components/reveal";
import { CountUp } from "@/components/count-up";
import { getActiveUsers, getPublishedCount, getRatingStats } from "@/lib/stats";

const stats = [
  { label: "کاربر فعال" },
  { label: "میانگین امتیاز کاربران" },
  { label: "صفحات و پروژه‌های منتشرشدة" },
];

/** آمار واقعی ومحاسبه‌شده از دیتابیس (بدون عدد فرضی). */
export default async function Stats() {
  const [activeUsers, rating, published] = await Promise.all([
    getActiveUsers(),
    getRatingStats(),
    getPublishedCount(),
  ]);

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <div className="glass grid grid-cols-2 gap-6 rounded-4xl p-8 md:grid-cols-3 md:p-10">
        {[
          { value: activeUsers, suffix: "", label: stats[0].label },
          { value: rating.average, suffix: "/ ۵", label: stats[1].label },
          { value: published, suffix: "", label: stats[2].label },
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
