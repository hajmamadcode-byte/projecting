import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "ورود" };

export default async function LoginPage() {
  const settings = await getSettings();
  return (
    <div className="py-10">
      <AuthForm mode="login" settings={settings} />
    </div>
  );
}
