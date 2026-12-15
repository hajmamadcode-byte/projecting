import type { Metadata, Viewport } from "next";
import { Vazirmatn } from "next/font/google";
import "./globals.css";

const vazir = Vazirmatn({
  subsets: ["arabic", "latin"],
  variable: "--font-vazir",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "وید استار امسی | سرور ماینکرفت فارسی",
    template: "%s | وید استار امسی",
  },
  description:
    "وید استار امسی (VoidStarMc)؛ سرور ماینکرفت فارسی‌زبان با ایونت‌های هفتگی، فروشگاه و پشتیبانی سریع. IP سرور را کپی کنید و همین حالا وارد بازی شوید.",
  keywords: ["وید استار", "VoidStarMc", "سرور ماینکرفت", "ماینکرفت فارسی", "Minecraft server"],
  authors: [{ name: "VoidStarMc" }],
  openGraph: {
    title: "وید استار امسی | سرور ماینکرفت فارسی",
    description: "سرور ماینکرفت فارسی‌زبان؛ ایونت هفتگی، فروشگاه و پشتیبانی سریع.",
    locale: "fa_IR",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0b10",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl" className="dark">
      <body className={`${vazir.variable} min-h-screen overflow-x-hidden antialiased`}>
        <noscript>
          <div style={{ padding: "2rem", textAlign: "center", fontFamily: "system-ui" }}>
            برای استفاده از وید استار امسی، جاوااسکریپت مرورگر را فعال کنید.
          </div>
        </noscript>
        {children}
      </body>
    </html>
  );
}
