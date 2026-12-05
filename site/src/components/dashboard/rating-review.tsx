"use client";

import { useEffect, useState } from "react";
import { Star, Loader2, Check, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type RatingReviewProps = { user: { id: string; name: string } };

export function RatingReview({ user }: RatingReviewProps) {
  const [myRating, setMyRating] = useState<number | null>(null);
  const [ratingCount, setRatingCount] = useState(0);
  const [ratingAvg, setRatingAvg] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<
    "idle" | "ok" | "err"
  >("idle");
  const [statusMsg, setStatusMsg] = useState("");

  async function loadStats() {
    const r = await fetch("/api/rating");
    const d = (await r.json()) ?? {};
    setRatingAvg(d.average ?? 0);
    setRatingCount(d.count ?? 0);
    const me = await fetch("/api/rating/me");
    const md = (await me.json()) ?? {};
    if (md.stars) setMyRating(md.stars);
  }

  async function setRating(stars: number) {
    setSubmitting(true);
    const res = await fetch("/api/rating", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stars }),
    });
    const d = await res.json().catch(() => ({}));
    setSubmitting(false);
    if (!res.ok) {
      setStatus("err");
      setStatusMsg(d.error ?? "ثبت امتیاز ناموفق بود.");
      return;
    }
    setMyRating(stars);
    setStatus("ok");
    setStatusMsg("امتیاز شما ثبت شد.");
    loadStats();
  }

  async function submitReview() {
    if (!reviewText.trim()) return;
    setSubmitting(true);
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: reviewText.trim() }),
    });
    const d = await res.json().catch(() => ({}));
    setSubmitting(false);
    if (!res.ok) {
      setStatus("err");
      setStatusMsg(d.error ?? "ثبت بازبینی ناموفق بود.");
      return;
    }
    setReviewText("");
    setStatus("ok");
    setStatusMsg(d.message ?? "بازبینی شما ثبت شد و منتظر تایید مدیریت است.");
  }

  useEffect(() => {
    loadStats();
  }, []);

  return (
    <div className="glass rounded-4xl p-6 sm:p-7 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold">نظر و امتیاز شما</h3>
          <p className="text-xs text-muted-foreground">
            تجربه از آرمان وب را به ما بگویید.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {/* امتیاز */}
        <div className="glass rounded-3xl p-4">
          <p className="text-xs text-muted-foreground mb-3">امتیاز ۱ تا ۵ ستاره</p>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((s) => (
              <button
                key={s}
                onClick={() => setRating(s)}
                disabled={submitting}
                className={cn(
                  "h-10 w-10 rounded-lg transition",
                  myRating !== null
                    ? s <= myRating
                      ? "bg-gold text-black"
                      : "bg-muted/50 text-muted-foreground"
                    : s <= (myRating ?? 0)
                      ? "bg-gold text-black"
                      : "bg-muted/50 hover:bg-primary/10 text-muted-foreground hover:text-primary",
                )}
                aria-label={`امتیاز ${s} ستاره`}
              >
                <Star className="h-5 w-5" />
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            میانگین: {ratingAvg.toFixed(1)} / ۵ ({ratingCount} نفر)
          </p>
        </div>

        {/* بازبینی */}
        <div className="glass rounded-3xl p-4">
          <p className="text-xs text-muted-foreground mb-3">بازبینی متنی</p>
          <textarea
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            rows={4}
            placeholder="نظرتان درباره آرمان وب را بنویسید..."
            className="w-full rounded-2xl border border-border bg-background/50 p-3 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none"
            disabled={submitting}
          />
          <Button
            onClick={submitReview}
            disabled={submitting || !reviewText.trim()}
            className="w-full mt-3"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
            ثبت بازبینی
          </Button>
        </div>
      </div>

      {status !== "idle" && (
        <div
          className={cn(
            "rounded-xl px-4 py-3 text-sm flex items-center gap-2",
            status === "ok"
              ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
              : "bg-red-500/10 text-red-500 border border-red-500/20",
          )}
        >
          {status === "ok" ? <Check className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          {statusMsg}
        </div>
      )}
    </div>
  );
}
