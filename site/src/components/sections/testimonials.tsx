import { Reveal } from "@/components/reveal";
import { Star, Quote } from "lucide-react";
import { getApprovedReviews } from "@/lib/stats";
import { cn } from "@/lib/utils";

/** فقط بازبینی‌های تاییدشده توسط مدیریت نمایش داده می‌شوند. */
export default async function Testimonials() {
  const reviews = await getApprovedReviews();

  return (
    <section className="mx-auto max-w-6xl px-4 py-20">
      {reviews.length > 0 ? (
        <>
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-black sm:text-4xl">
              کاربران درباره ما <span className="text-gradient">چه می‌گویند</span>
            </h2>
            <p className="mt-4 text-muted-foreground">
              بازبینی‌های تاییدشده کاربران آرمان وب.
            </p>
          </Reveal>

          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {reviews.map((t, i) => (
              <Reveal key={t.id} delay={i * 0.08}>
                <figure className="group glass h-full rounded-3xl p-7 transition-all duration-300 hover:-translate-y-1 hover:border-primary/40">
                  <div className="flex items-center justify-between">
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, s) => (
                        <Star
                          key={s}
                          className={cn(
                            "h-4 w-4",
                            s < (t.rating ?? 0)
                              ? "fill-gold text-gold"
                              : "text-muted-foreground/30",
                          )}
                        />
                      ))}
                    </div>
                    <Quote className="h-8 w-8 text-primary/20" />
                  </div>
                  <blockquote className="mt-4 text-sm leading-8 text-foreground/90">
                    {t.content}
                  </blockquote>
                  <figcaption className="mt-6 flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-primary to-accent font-bold text-white">
                      {t.user?.name.charAt(0) ?? "?"}
                    </span>
                    <div>
                      <p className="font-bold">{t.user?.name ?? "کاربر"} </p>
                      <p className="text-xs text-muted-foreground">
                        بازبینی کاربری
                      </p>
                    </div>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </>
      ) : (
        <Reveal className="mx-auto max-w-2xl text-center py-20">
          <p className="text-muted-foreground">
            هنوز بازبینی تاییدشده‌ای وجود ندارد. اولین شخص باشید که نظرتان را
            ثبت کنید.
          </p>
        </Reveal>
      )}
    </section>
  );
}