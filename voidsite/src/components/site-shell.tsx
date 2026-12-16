import * as React from "react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { getSettings } from "@/lib/settings";

/** پوسته سراسری سایت: نوبار + محتوا + فوتر */
export async function SiteShell({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar settings={settings} />
      <main className="flex-1 pt-28">{children}</main>
      <Footer settings={settings} />
    </div>
  );
}
