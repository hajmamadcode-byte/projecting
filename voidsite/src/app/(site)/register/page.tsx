import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "ثبت‌نام" };

export default async function RegisterPage() {
  const settings = await getSettings();
  return (
    <div className="py-10">
      <AuthForm mode="register" settings={settings} />
    </div>
  );
}
