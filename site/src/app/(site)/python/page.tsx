import type { Metadata } from "next";
import { Reveal } from "@/components/reveal";
import { PythonHosting } from "@/components/python/python-hosting";
import { Terminal, FolderTree, Package, Play } from "lucide-react";

export const metadata: Metadata = {
  title: "میزبانی پایتون",
  description:
    "بخش اختصاصی پایتون؛ فایل و پوشه بساز، کتابخانه نصب کن و کد را با ترمینال در مرورگر اجرا کن.",
};

const perks = [
  { icon: Terminal, label: "ترمینال تعاملی" },
  { icon: FolderTree, label: "فایل و پوشه" },
  { icon: Package, label: "نصب کتابخانه" },
  { icon: Play, label: "اجرای زنده" },
];

export default function PythonHostingPage() {
  return (
    <div className="mx-auto max-w-6xl px-4">
      <Reveal className="mx-auto max-w-2xl text-center">
        <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs text-muted-foreground">
          <Terminal className="h-4 w-4 text-primary" /> بخش اختصاصی پایتون
        </span>
        <h1 className="mt-5 text-3xl font-black sm:text-5xl">
          میزبانی <span className="text-gradient">پایتون</span>
        </h1>
        <p className="mt-5 text-muted-foreground">
          فایل‌های پایتون و پوشه بسازید، کتابخانه دلخواه نصب کنید و برنامه را همان‌جا
          در مرورگر اجرا کنید.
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
        <PythonHosting />
      </div>
    </div>
  );
}