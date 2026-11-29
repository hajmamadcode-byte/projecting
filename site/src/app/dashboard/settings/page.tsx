import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { ProfileForm } from "@/components/dashboard/profile-form";

export const metadata: Metadata = { title: "تنظیمات پروفایل" };

export default async function SettingsPage() {
  const user = (await getCurrentUser())!;
  return (
    <div className="mx-auto max-w-2xl">
      <ProfileForm
        user={{
          name: user.name,
          email: user.email,
          phone: user.phone,
          avatar: user.avatar,
          bio: user.bio,
        }}
      />
    </div>
  );
}