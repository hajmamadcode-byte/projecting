import type { Metadata } from "next";
import { Reveal } from "@/components/reveal";
import { BuilderStudio } from "@/components/builder/studio";
import { Code2, FolderTree, Languages, MonitorPlay } from "lucide-react";

export const metadata: Metadata = {
  title: "ساخت سایت حرفه‌ای",
  description:
    "ویرایشگر حرفه‌ای شبیه VS Code با مدیریت فایل و پشتیبانی از همه زبان‌ها؛ پروژه را منتشر کن و لینک بگیر.",
};

const perks = [
  { icon: Code2, label: "ویرایشگر شبیه VS Code" },
  { icon: FolderTree, label: "مدیریت فایل" },
  { icon: Languages, label: "پشتیبانی همه زبان‌ها" },
  { icon: MonitorPlay, label: "پیش‌نمایش زنده" },
];

export default function BuilderPage() {
  return (
    <div className="mx-auto max-w-6xl px-4">
      <Reveal className="mx-auto max-w-2xl text-center">
        <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs text-muted-foreground">
          <Code2 className="h-4 w-4 text-primary" /> ساخت سایت حرفه‌ای
        </span>
        <h1 className="mt-5 text-3xl font-black sm:text-5xl">
          پروژه بساز، <span className="text-gradient">منتشر کن</span>
        </h1>
        <p className="mt-5 text-muted-foreground">
          چند فایل بساز، با ویرایشگر حرفه‌ای ویرایش کن و یک لینک عمومی بگیر.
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

      <div className="mt-10">
        <BuilderStudio />
      </div>
    </div>
  );
}