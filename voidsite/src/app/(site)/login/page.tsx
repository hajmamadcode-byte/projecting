import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";

export const metadata: Metadata = { title: "ورود" };

export default function LoginPage() {
  return (
    <div className="py-10">
      <AuthForm mode="login" />
    </div>
  );
}
