import type { Metadata } from "next";
import { TicketIcon } from "@/components/icons";
import { UserTickets } from "@/components/panel/user-tickets";

export const metadata: Metadata = { title: "پشتیبانی و تیکت‌ها" };

export default function TicketsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pb-10">
      <div className="mb-6 flex items-center gap-2 rounded-xl border border-primary/25 bg-primary/10 px-4 py-3 text-xs text-primary">
        <TicketIcon className="h-4 w-4 shrink-0" />
        تیکت‌های شما ظرف ۲۴ ساعت پاسخ داده خواهد شد. (حداکثر ۳ تیکت فعال)
      </div>
      <UserTickets />
    </div>
  );
}
