import type { Metadata } from "next";
import { UserTickets } from "@/components/dashboard/tickets";

export const metadata: Metadata = { title: "پشتیبانی" };

export default function TicketsPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <UserTickets />
    </div>
  );
}