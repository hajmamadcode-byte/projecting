import type { Metadata } from "next";
import { Chat } from "@/components/dashboard/chat";

export const metadata: Metadata = { title: "پیام‌ها" };

export default function ChatPage() {
  return (
    <div className="mx-auto max-w-5xl">
      <Chat />
    </div>
  );
}