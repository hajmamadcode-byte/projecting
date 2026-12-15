import type { Metadata } from "next";
import { SettingsForm } from "@/components/admin/settings-form";

export const metadata: Metadata = { title: "تنظیمات سرور" };

export default function AdminSettingsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 pb-10">
      <h1 className="text-2xl font-black">
        تنظیمات <span className="text-gradient">سرور و CMS</span>
      </h1>
      <p className="mb-6 mt-2 text-sm text-muted-foreground">
        آی‌پی سرور، متن‌های صفحه اصلی و متغیر تعداد بازیکنان از همینجا کنترل می‌شود.
      </p>
      <SettingsForm />
    </div>
  );
}
