const techs = [
  "Next.js",
  "React",
  "TypeScript",
  "Tailwind CSS",
  "Prisma",
  "Framer Motion",
  "Node.js",
  "Vercel",
];

/** نوار متحرک تکنولوژی‌ها (Marquee) */
export function LogoCloud() {
  const list = [...techs, ...techs];
  return (
    <section className="border-y border-border/60 py-8">
      <p className="mb-6 text-center text-xs uppercase tracking-widest text-muted-foreground">
        ساخته‌شده با تکنولوژی‌های برتر دنیا
      </p>
      <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
        <div className="flex w-max animate-marquee gap-10">
          {list.map((t, i) => (
            <span
              key={i}
              className="whitespace-nowrap text-lg font-bold text-muted-foreground/60 transition-colors hover:text-foreground"
            >
              {t}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}