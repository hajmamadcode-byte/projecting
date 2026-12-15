import { redirect } from "next/navigation";
import * as React from "react";
import { isAdmin } from "@/lib/auth";
import { SiteShell } from "@/components/site-shell";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAdmin())) redirect("/login");
  return <SiteShell>{children}</SiteShell>;
}
