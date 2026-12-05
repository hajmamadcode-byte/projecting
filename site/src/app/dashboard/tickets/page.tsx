import type { Metadata } from "next";
import { LifeBuoy } from "lucide-react";
import { UserTickets } from "@/components/dashboard/tickets";

export const metadata: Metadata = { title: "پشتیبانی" };

export default function TicketsPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex items-center gap-2 rounded-xl bg-blue-500/10 px-4 py-3 text-xs text-blue-400">
        <LifeBuoy className="h-4 w-4" />
        تیکت‌های شما در مدت ۲۴ ساعت پاسخ داده می‌شود.
      </div>
      <UserTickets />
    </div>
  );
}