import type { Metadata, Viewport } from "next";
import { Vazirmatn } from "next/font/google";
import { getSettings } from "@/lib/settings";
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
    title: "VoidStarMC | دنیای بعدی ماینکرفت",
    description: "به دنیای VoidStarMC بپیوندید؛ تجربه‌ای فارسی از ماینکرفت با فروشگاه و پشتیبانی اختصاصی.",
    locale: "fa_IR",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#08090d",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  const faviconUrl = settings.favicon_url?.trim();

  return (
    <html lang="fa" dir="rtl" className="dark">
      <head>
        {faviconUrl && (
          <>
            <link rel="icon" href={faviconUrl} />
            <link rel="shortcut icon" href={faviconUrl} />
            <link rel="apple-touch-icon" href={faviconUrl} />
          </>
        )}
      </head>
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
