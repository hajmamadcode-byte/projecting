import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/auth";
import { AdminFileEditor } from "@/components/admin/file-editor";

export default async function AdminFilePage({
  params,
}: {
  params: Promise<{ type: string; id: string }>;
}) {
  if (!(await isAdmin())) redirect("/admin");
  const { type, id } = await params;

  if (type === "project") {
    const p = await prisma.siteProject.findUnique({ where: { id } });
    if (!p) notFound();
    let files: { path: string; content: string }[] = [];
    try {
      files = JSON.parse(p.files) as { path: string; content: string }[];
    } catch {
      files = [];
    }
    return (
      <div className="mx-auto max-w-5xl space-y-3 p-4">
        <Link href="/admin" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowRight className="h-4 w-4" /> بازگشت به پنل
        </Link>
        <AdminFileEditor
          type="project"
          id={p.id}
          title={p.name}
          slug={p.slug}
          files={files}
        />
      </div>
    );
  }

  const page = await prisma.hostedPage.findUnique({ where: { id } });
  if (!page) notFound();
  return (
    <div className="mx-auto max-w-5xl space-y-3 p-4">
      <Link href="/admin" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowRight className="h-4 w-4" /> بازگشت به پنل
      </Link>
      <AdminFileEditor
        type="host"
        id={page.id}
        title={page.title}
        slug={page.slug}
        html={page.html}
      />
    </div>
  );
}