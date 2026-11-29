import type { Metadata } from "next";
import { Reveal } from "@/components/reveal";
import { HostForm } from "@/components/host-form";
import { Gift, Zap, Link2 } from "lucide-react";

export const metadata: Metadata = {
  title: "میزبانی رایگان",
  description: "کد HTML خود را بدهید و فوراً یک لینک عمومی رایگان بگیرید.",
};

const perks = [
  { icon: Zap, label: "انتشار فوری" },
  { icon: Link2, label: "لینک عمومی" },
  { icon: Gift, label: "کاملاً رایگان" },
];

export default function HostPage() {
  return (
    <div className="mx-auto max-w-6xl px-4">
      <Reveal className="mx-auto max-w-2xl text-center">
        <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs text-muted-foreground">
          <Gift className="h-4 w-4 text-primary" /> میزبانی رایگان آرمان وب
        </span>
        <h1 className="mt-5 text-3xl font-black sm:text-5xl">
          کد بده، <span className="text-gradient">لینک بگیر</span>
        </h1>
        <p className="mt-5 text-muted-foreground">
          هر صفحه HTML که بخواهید را اینجا وارد کنید؛ آرمان وب آن را روی سرور
          اجرا می‌کند و یک لینک عمومی رایگان به شما می‌دهد.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {perks.map((p) => (
            <span
              key={p.label}
              className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm"
            >
              <p.icon className="h-4 w-4 text-primary" /> {p.label}
            </span>
          ))}
        </div>
      </Reveal>

      <div className="mt-12">
        <HostForm />
      </div>
    </div>
  );
}