import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { SiteEditor } from "@/components/dashboard/site-editor";

export default async function EditSitePage({
  params,
}: {
  params: Promise<{ type: string; slug: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const { type, slug } = await params;
  if (type !== "host" && type !== "project") notFound();

  return (
    <div className="mx-auto max-w-5xl space-y-3">
      <Link
        href="/dashboard/sites"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowRight className="h-4 w-4" /> بازگشت به سایت‌ها
      </Link>
      <SiteEditor type={type} slug={slug} vip={user.vip} />
    </div>
  );
}