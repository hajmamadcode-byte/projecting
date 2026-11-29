import type { Metadata } from "next";
import { Reveal } from "@/components/reveal";
import { ContactForm } from "@/components/contact-form";
import { Mail, Phone, MapPin, Clock } from "lucide-react";

export const metadata: Metadata = { title: "تماس با ما" };

const info = [
  { icon: Mail, label: "ایمیل", value: "info@arman.web", ltr: true },
  { icon: Phone, label: "تلفن", value: "۰۲۱-۱۲۳۴۵۶۷۸", ltr: false },
  { icon: MapPin, label: "آدرس", value: "تهران، خیابان ولیعصر، برج آرمان", ltr: false },
  { icon: Clock, label: "ساعات پاسخگویی", value: "شنبه تا پنجشنبه، ۹ تا ۱۸", ltr: false },
];

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-5xl px-4">
      <Reveal className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-black sm:text-5xl">
          با ما در <span className="text-gradient">تماس</span> باشید
        </h1>
        <p className="mt-5 text-muted-foreground">
          سوالی دارید؟ تیم ما همیشه آماده پاسخگویی است. فرم زیر را پر کنید.
        </p>
      </Reveal>

      <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <Reveal className="space-y-4">
          {info.map((it) => (
            <div key={it.label} className="glass flex items-center gap-4 rounded-3xl p-5">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-primary/12 text-primary">
                <it.icon className="h-6 w-6" />
              </span>
              <div>
                <p className="text-xs text-muted-foreground">{it.label}</p>
                <p className="font-medium" dir={it.ltr ? "ltr" : undefined}>
                  {it.value}
                </p>
              </div>
            </div>
          ))}
        </Reveal>

        <Reveal delay={0.1}>
          <ContactForm />
        </Reveal>
      </div>
    </div>
  );
}