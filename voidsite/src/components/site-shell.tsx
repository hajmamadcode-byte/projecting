import * as React from "react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

/** پوسته سراسری سایت: نوبار + محتوا + فوتر */
export async function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 pt-28">{children}</main>
      <Footer />
    </div>
  );
}
