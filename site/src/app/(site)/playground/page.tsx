import type { Metadata } from "next";
import { Playground } from "@/components/playground/playground";

export const metadata: Metadata = { title: "زمین بازی کد" };

export default function PlaygroundPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6 text-center">
        <h1 className="text-3xl font-black sm:text-4xl">
          زمین بازی <span className="text-gradient">کد</span>
        </h1>
        <p className="mt-2 text-sm text-muted-foreground sm:text-base">
          کد را پیست کنید، فایل آپلود کنید و نتیجه را زنده ببینید.
        </p>
      </div>
      <Playground />
    </div>
  );
}