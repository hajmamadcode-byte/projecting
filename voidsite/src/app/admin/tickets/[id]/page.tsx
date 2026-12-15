import { TicketChat } from "@/components/panel/ticket-chat";

export default async function AdminTicketDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <div className="mx-auto max-w-3xl px-4 pb-10">
      <TicketChat ticketId={id} mode="admin" />
    </div>
  );
}
