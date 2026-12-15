import type { Metadata } from "next";
import { hasDevAccess } from "@/lib/dev-auth";
import { DevGate } from "@/components/dev/dev-gate";
import { Button } from "@/components/ui/button";
import { LogoIcon } from "@/components/icons";

export const metadata: Metadata = {
  title: "بخش توسعه‌دهنده",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function DevPage() {
  const authed = await hasDevAccess();

  return (
    <div className="grid min-h-screen place-items-center px-4 py-10">
      <div className="w-full max-w-md">
        {authed ? (
          <div className="glass glow-primary rounded-4xl p-7 text-center sm:p-8">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-primary to-accent text-white shadow-lg shadow-primary/30">
              <LogoIcon className="h-7 w-7" />
            </span>
            <h1 className="mt-4 text-2xl font-black">دانلود سورس‌کد وید استار</h1>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">
              فایل ZIP کامل پروژه شامل فرانت‌اند و بک‌اند آماده دانلود است.
            </p>
            <a href="/api/dev/download" className="mt-6 block">
              <Button size="lg" className="w-full">
                دانلود voidstar-source.zip
              </Button>
            </a>
            <p className="mt-4 text-[11px] text-muted-foreground">
              دسترسی شما موقت است؛ پس از اصلاح کد، فایل اصلاح‌شده را تحویل دهید.
            </p>
          </div>
        ) : (
          <DevGate />
        )}
      </div>
    </div>
  );
}
