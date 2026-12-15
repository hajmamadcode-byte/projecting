import { redirect } from "next/navigation";
import * as React from "react";
import { getCurrentUser } from "@/lib/auth";
import { SiteShell } from "@/components/site-shell";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return <SiteShell>{children}</SiteShell>;
}
