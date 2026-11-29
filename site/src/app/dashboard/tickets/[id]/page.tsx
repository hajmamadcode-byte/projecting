import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { TicketChat } from "@/components/dashboard/ticket-chat";

export const metadata: Metadata = { title: "گفتگوی تیکت" };

export default async function TicketChatPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const ticket = await prisma.ticket.findUnique({
    where: { id },
    include: { replies: { orderBy: { createdAt: "asc" } } },
  });
  if (!ticket || ticket.userId !== user.id) notFound();

  const plain = {
    id: ticket.id,
    subject: ticket.subject,
    message: ticket.message,
    status: ticket.status,
    category: ticket.category,
    image: ticket.image,
    createdAt: ticket.createdAt.toISOString(),
    replies: ticket.replies.map((r) => ({
      id: r.id,
      message: r.message,
      authorName: r.authorName,
      authorRole: r.authorRole,
      createdAt: r.createdAt.toISOString(),
    })),
  };

  return (
    <div className="mx-auto max-w-3xl space-y-3">
      <Link
        href="/dashboard/tickets"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowRight className="h-4 w-4" /> بازگشت به تیکت‌ها
      </Link>
      <TicketChat ticket={plain} me={{ role: "user", name: user.name }} />
    </div>
  );
}