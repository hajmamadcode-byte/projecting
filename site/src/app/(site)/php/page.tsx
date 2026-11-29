import type { Metadata } from "next";
import { Reveal } from "@/components/reveal";
import { PhpHosting } from "@/components/php/php-hosting";
import { Code2, FolderTree, Play, Rocket } from "lucide-react";

export const metadata: Metadata = {
  title: "میزبانی PHP",
  description:
    "بخش اختصاصی میزبانی PHP؛ پروژه PHP بساز، در مرورگر اجرا کن و لینک عمومی بگیر. همراه با ابزارهای PHP.",
};

const perks = [
  { icon: Code2, label: "ویرایشگر PHP" },
  { icon: FolderTree, label: "مدیریت فایل" },
  { icon: Play, label: "اجرای زنده در مرورگر" },
  { icon: Rocket, label: "انتشار با لینک" },
];

export default function PhpHostingPage() {
  return (
    <div className="mx-auto max-w-6xl px-4">
      <Reveal className="mx-auto max-w-2xl text-center">
        <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs text-muted-foreground">
          <Code2 className="h-4 w-4 text-primary" /> بخش اختصاصی PHP
        </span>
        <h1 className="mt-5 text-3xl font-black sm:text-5xl">
          میزبانی <span className="text-gradient">PHP</span>
        </h1>
        <p className="mt-5 text-muted-foreground">
          پروژه PHP خود را بسازید، همان‌جا در مرورگر اجرا کنید و با یک لینک عمومی منتشر کنید.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {perks.map((p) => (
            <span key={p.label} className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm">
              <p.icon className="h-4 w-4 text-primary" /> {p.label}
            </span>
          ))}
        </div>
      </Reveal>

      <div className="mt-10">
        <PhpHosting />
      </div>
    </div>
  );
}