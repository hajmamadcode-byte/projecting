import type { Metadata } from "next";
import { isAdmin } from "@/lib/auth";
import { AdminLogin } from "@/components/admin/login";
import { AdminDashboard } from "@/components/admin/dashboard";

export const metadata: Metadata = { title: "پنل مدیریت" };

export default async function AdminPage() {
  const admin = await isAdmin();
  return admin ? <AdminDashboard /> : <AdminLogin />;
}