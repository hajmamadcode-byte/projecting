import type { Metadata } from "next";
import { hasDevAccess } from "@/lib/dev-auth";
import { prisma } from "@/lib/prisma";
import { DevGate } from "@/components/dev/dev-gate";
import { DevUploadPanel } from "@/components/dev/dev-upload";

export const metadata: Metadata = {
  title: "بخش توسعه‌دهنده",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function DevPage() {
  const authed = await hasDevAccess();

  let current: { name: string; size: number; uploadedAt: string } | null = null;
  if (authed) {
    const rec = await prisma.devUpload.findFirst({
      orderBy: { createdAt: "desc" },
      select: { name: true, size: true, createdAt: true },
    });
    if (rec) {
      current = { name: rec.name, size: rec.size, uploadedAt: rec.createdAt.toISOString() };
    }
  }

  return (
    <div className="grid min-h-screen place-items-center px-4 py-10">
      <div className="w-full max-w-md">
        {authed ? <DevUploadPanel current={current} /> : <DevGate />}
      </div>
    </div>
  );
}
