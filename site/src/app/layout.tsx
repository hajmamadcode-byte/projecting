import type { Metadata, Viewport } from "next";
import { Vazirmatn, Fira_Code } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { AdBar } from "@/components/ad-bar";
import "./globals.css";

/* فونت فارسی وزیرمتن — از Google Fonts به‌صورت بهینه بارگذاری می‌شود */
const vazir = Vazirmatn({
  subsets: ["arabic", "latin"],
  variable: "--font-vazir",
  display: "swap",
});

/* فونت کد Fira Code برای ویرایشگر حرفه‌ای */
const fira = Fira_Code({
  subsets: ["latin"],
  variable: "--font-fira",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "آرمان وب | تجربه‌ای لوکس در وب",
    template: "%s | آرمان وب",
  },
  description:
    "آرمان وب؛ پلتفرمی مدرن، امن و دیزاین‌محور برای ساخت تجربه‌های دیجیتال خارق‌العاده. فارسی، راست‌چین و ریسپانسیو.",
  keywords: ["آرمان وب", "وب مدرن", "دیزاین", "Next.js", "فارسی", "RTL"],
  authors: [{ name: "آرمان وب" }],
  openGraph: {
    title: "آرمان وب | تجربه‌ای لوکس در وب",
    description: "پلتفرمی مدرن، امن و دیزاین‌محور برای ساخت تجربه‌های دیجیتال.",
    locale: "fa_IR",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f6fb" },
    { media: "(prefers-color-scheme: dark)", color: "#07060d" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <body className={`${vazir.variable} ${fira.variable} min-h-screen overflow-x-hidden antialiased`}>
        <noscript>
          <div style={{ padding: "2rem", textAlign: "center", fontFamily: "system-ui" }}>
            برای استفاده از آرمان وب، جاوااسکریپت مرورگر را فعال کنید.
          </div>
        </noscript>
        <ThemeProvider>{children}</ThemeProvider>
        <AdBar />
      </body>
    </html>
  );
}