"use client";

import { useEffect, useState } from "react";
import { Clock, Check, X, Loader2, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn, formatDate } from "@/lib/utils";

type ReviewRow = {
  id: string;
  content: string;
  rating: number | null;
  approved: boolean;
  createdAt: string;
  user?: { name: string | null; email: string | null } | null;
};

export function ReviewsPanel() {
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/admin/reviews");
    const data = await res.json().catch(() => ({}));
    setReviews(data.reviews ?? []);
    setLoading(false);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, []);

  async function toggle(id: string, approved: boolean) {
    setBusy(id);
    try {
      await fetch(`/api/admin/reviews?id=${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approved }),
      });
      await load();
    } finally {
      setBusy(null);
    }
  }

  if (loading) {
    return (
      <div className="glass grid h-[70vh] place-items-center rounded-3xl text-muted-foreground">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold">بازبینی‌های کاربران</h3>
        <p className="text-xs text-muted-foreground">
          بازبینی‌های ثبت‌شده؛ تایید یا رد کنید.
        </p>
      </div>

      {reviews.length === 0 ? (
        <p className="p-4 text-center text-sm text-muted-foreground rounded-2xl glass">
          بازبینی‌ای ثبت نشده است.
        </p>
      ) : (
        <div className="glass overflow-auto rounded-3xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border/50 text-xs text-muted-foreground">
                <th className="pb-3 pr-4">کاربر</th>
                <th className="pb-3">امتیاز</th>
                <th className="pb-3">متن</th>
                <th className="pb-3">تاریخ</th>
                <th className="pb-3">وضعیت</th>
                <th className="pb-3">عملیات</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((r) => {
                const initial = (r.user?.name ?? "").charAt(0) || "?";
                const ratingStars = r.rating
                  ? [1, 2, 3, 4, 5].map((s) => (
                      <span
                        key={s}
                        className={cn(
                          "h-3 w-3",
                            s <= (r.rating ?? 0)
                            ? "fill-gold text-gold"
                            : "text-muted-foreground/30",
                        )}
                      >
                        <Star className="h-3 w-3" />
                      </span>
                    ))
                  : <span className="text-muted-foreground">—</span>;

                return (
                  <tr
                    key={r.id}
                    className={cn(
                      "group hover:bg-primary/5 border-b border-border/50",
                      r.approved ? "bg-emerald-500/10" : "",
                    )}
                  >
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <span className="shrink-0 grid h-8 w-8 place-items-center rounded-full bg-primary/10 text-primary font-bold">
                          {initial}
                        </span>
                        <span className="text-sm font-medium">
                          {r.user?.name ?? "کاربر"}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-xs">{ratingStars}</td>
                    <td className="py-3 pr-4 text-sm text-muted-foreground max-w-[300px] truncate">
                      {r.content}
                    </td>
                    <td className="py-3 pr-4 text-xs text-muted-foreground" dir="ltr">
                      {formatDate(r.createdAt)}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold",
                          r.approved
                            ? "bg-emerald-500/15 text-emerald-500"
                            : "bg-amber-500/15 text-amber-500",
                        )}
                      >
                        {r.approved ? <Check className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                        {r.approved ? "تایید شده" : "در انتظار"}
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      <div className="flex gap-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toggle(r.id, true)}
                          disabled={busy === r.id || r.approved}
                          className="text-emerald-500"
                        >
                          {busy === r.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
                          تایید
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toggle(r.id, false)}
                          disabled={busy === r.id || !r.approved}
                          className="text-red-500"
                        >
                          {busy === r.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <X className="h-3 w-3" />}
                          رد
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
