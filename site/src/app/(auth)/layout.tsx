import Link from "next/link";
import { Sparkles } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

/** چیدمان صفحات احراز هویت (ورود/ثبت‌نام) */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden">
      {/* پس‌زمینه نورانی */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-24 right-1/3 h-80 w-80 rounded-full bg-primary/25 blur-[120px] animate-aurora" />
        <div className="absolute bottom-0 left-1/4 h-72 w-72 rounded-full bg-accent/25 blur-[120px] animate-aurora [animation-delay:-8s]" />
      </div>

      <div className="flex items-center justify-between p-5">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-primary to-accent text-white">
            <Sparkles className="h-5 w-5" />
          </span>
          <span className="text-lg font-extrabold">
            آرمان<span className="text-gradient">وب</span>
          </span>
        </Link>
        <ThemeToggle />
      </div>

      <main className="flex flex-1 items-center justify-center px-4 py-8">
        {children}
      </main>
    </div>
  );
}