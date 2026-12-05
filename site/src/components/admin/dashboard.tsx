"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, RefreshCw, Ticket as TicketIcon, User, Loader2, Users, Globe, MessageSquare, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TicketChat, type ChatTicket } from "@/components/dashboard/ticket-chat";
import { UsersPanel } from "@/components/admin/users-panel";
import { SitesPanel } from "@/components/admin/sites-panel";
import { MessagesPanel } from "@/components/admin/messages-panel";
import { ReviewsPanel } from "@/components/admin/reviews-panel";
import { cn, formatDate } from "@/lib/utils";

type Ticket = ChatTicket & { user?: { name: string; email: string } | null };
type Tab = "tickets" | "users" | "sites" | "messages" | "reviews";

const statusLabel: Record<string, string> = {
  open: "باز",
  answered: "پاسخ داده‌شده",
  closed: "بسته",
};

export function AdminDashboard() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("tickets");
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/tickets");
    const data = await res.json().catch(() => ({}));
    setTickets(data.tickets ?? []);
    setSelected((s) => s ?? data.tickets?.[0]?.id ?? null);
    setLoading(false);
  }
  useEffect(() => {
    load();
  }, []);

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  }

  async function toggleClose(t: ChatTicket) {
    const status = t.status === "closed" ? "open" : "closed";
    await fetch(`/api/tickets/${t.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    await load();
  }

  const current = tickets.find((t) => t.id === selected);

  const tabs: { id: Tab; label: string; icon: typeof TicketIcon }[] = [
    { id: "tickets", label: "تیکت‌ها", icon: TicketIcon },
    { id: "users", label: "کاربران", icon: Users },
    { id: "sites", label: "سایت‌ها", icon: Globe },
    { id: "messages", label: "پیام‌ها", icon: MessageSquare },
    { id: "reviews", label: "بازبینی‌ها", icon: Pencil },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="glass sticky top-0 z-10 flex items-center justify-between px-4 py-3">
        <h1 className="text-lg font-black">پنل مدیریت</h1>
        <div className="flex gap-2">
          {tab === "tickets" && (
            <Button variant="outline" size="sm" onClick={load}>
              <RefreshCw className="h-4 w-4" /> بروزرسانی
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={logout}>
            <LogOut className="h-4 w-4" /> خروج
          </Button>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 pt-4">
        <div className="mb-4 flex gap-1 rounded-2xl bg-muted/50 p-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                "flex flex-1 items-center justify-center gap-2 rounded-xl py-2 text-sm font-bold transition",
                tab === t.id ? "bg-card text-foreground shadow" : "text-muted-foreground",
              )}
            >
              <t.icon className="h-4 w-4" /> {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-6xl p-4">
        {tab === "users" && <UsersPanel />}
        {tab === "sites" && <SitesPanel />}
        {tab === "messages" && <MessagesPanel />}
        {tab === "reviews" && <ReviewsPanel />}
        {tab === "tickets" && (
          <div className="grid gap-4 md:grid-cols-[320px_1fr]">
            <aside className="glass h-[75vh] overflow-auto rounded-3xl p-2">
              {loading ? (
                <div className="grid h-full place-items-center text-muted-foreground">
                  <Loader2 className="h-6 w-6 animate-spin" />
                </div>
              ) : tickets.length === 0 ? (
                <p className="p-4 text-center text-sm text-muted-foreground">تیکتی وجود ندارد.</p>
              ) : (
                <ul className="space-y-1">
                  {tickets.map((t) => (
                    <li key={t.id}>
                      <button
                        onClick={() => setSelected(t.id)}
                        className={cn(
                          "w-full rounded-2xl p-3 text-right transition",
                          selected === t.id ? "bg-primary/12" : "hover:bg-primary/5",
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate font-bold">{t.subject}</span>
                          <span
                            className={cn(
                              "shrink-0 rounded-full px-2 py-0.5 text-[10px]",
                              t.status === "closed"
                                ? "bg-muted text-muted-foreground"
                                : t.status === "answered"
                                  ? "bg-emerald-500/15 text-emerald-500"
                                  : "bg-amber-500/15 text-amber-500",
                            )}
                          >
                            {statusLabel[t.status]}
                          </span>
                        </div>
                        <p className="mt-1 flex items-center gap-1 truncate text-xs text-muted-foreground">
                          <User className="h-3 w-3" /> {t.user?.name ?? "کاربر"} · {formatDate(t.createdAt)}
                        </p>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </aside>

            <section className="min-h-[75vh]">
              {!current ? (
                <div className="glass grid h-[75vh] place-items-center rounded-3xl text-muted-foreground">
                  <TicketIcon className="h-8 w-8" /> یک تیکت را انتخاب کنید
                </div>
              ) : (
                <TicketChat
                  key={current.id}
                  ticket={current}
                  me={{ role: "admin", name: "مدیر" }}
                  onSent={load}
                  onToggleClose={toggleClose}
                />
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}