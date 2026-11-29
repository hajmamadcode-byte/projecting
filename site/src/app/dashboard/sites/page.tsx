import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SitesManager } from "@/components/dashboard/sites-manager";

export const metadata: Metadata = { title: "مدیریت سایت‌ها" };

export default async function SitesPage() {
  const user = (await getCurrentUser())!;
  const isAdmin = user.role === "admin";

  const [pages, projects] = await Promise.all([
    prisma.hostedPage.findMany({
      where: isAdmin ? {} : { userId: user.id },
      select: { slug: true, title: true, views: true, createdAt: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.siteProject.findMany({
      where: isAdmin ? {} : { userId: user.id },
      select: { slug: true, name: true, views: true, createdAt: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-black">مدیریت سایت‌ها</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          پروژه‌ها و صفحات منتشرشده خود را مدیریت کنید.
        </p>
      </div>
      <SitesManager
        pages={pages.map((p) => ({ ...p, createdAt: p.createdAt.toISOString() }))}
        projects={projects.map((p) => ({ ...p, createdAt: p.createdAt.toISOString() }))}
      />
    </div>
  );
}