"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { X, Sparkles, Bot, ArrowLeft, Gift } from "lucide-react";

const AD_URL = "https://rubika.ir/botsazi_bot";
const STORAGE_KEY = "arman_ad_dismissed";

export function AdBar() {
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) === "1") {
        const id = setTimeout(() => setDismissed(true), 0);
        return () => clearTimeout(id);
      }
    } catch {
      /* ignore */
    }
  }, []);

  function close() {
    setDismissed(true);
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      /* ignore */
    }
  }

  if (dismissed) return null;

  return (
    <>
      <AnimatePresence>
        <motion.div
          initial={{ y: 120, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 120, opacity: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 26 }}
          className="fixed inset-x-0 bottom-0 z-40 px-3 pb-3"
          dir="rtl"
        >
          <div className="ad-gradient mx-auto max-w-5xl rounded-3xl p-[1.5px] shadow-2xl shadow-primary/30">
            <div className="glass relative overflow-hidden rounded-3xl px-4 py-3 sm:px-5">
              {/* هاله‌های متحرک */}
              <motion.span
                aria-hidden
                className="pointer-events-none absolute -left-10 -top-12 h-32 w-32 rounded-full bg-primary/30 blur-2xl"
                animate={{ scale: [1, 1.4, 1], opacity: [0.4, 0.7, 0.4] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              />
              <motion.span
                aria-hidden
                className="pointer-events-none absolute -bottom-14 right-10 h-32 w-32 rounded-full bg-accent/30 blur-2xl"
                animate={{ scale: [1.3, 1, 1.3], opacity: [0.5, 0.3, 0.5] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              />

              <div className="relative flex items-center gap-3">
                {/* عنوان تبلیغات */}
                <span className="hidden shrink-0 items-center gap-1 rounded-full bg-black/25 px-3 py-1 text-[11px] font-bold text-white/90 sm:inline-flex">
                  <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                  تبلیغات
                </span>

                {/* پوستر */}
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <motion.span
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-primary to-accent text-white shadow-lg shadow-primary/40"
                    animate={{ rotate: [0, -8, 8, 0], y: [0, -2, 0] }}
                    transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <Bot className="h-6 w-6" />
                  </motion.span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-black text-white sm:text-base">
                        ربات ساز روبیکا رایگان
                      </span>
                      <span className="hidden shrink-0 items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300 sm:inline-flex">
                        <Gift className="h-3 w-3" /> هدیه
                      </span>
                    </div>
                    <div className="truncate text-[11px] text-white/70">
                      همین حالا ربات خودت را در روبیکا بساز — بدون هزینه.
                    </div>
                  </div>
                </div>

                {/* دکمه */}
                <Link
                  href={AD_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex h-10 shrink-0 items-center justify-center gap-1 rounded-full bg-white px-4 text-xs font-black text-primary shadow-lg transition hover:scale-105 sm:text-sm"
                >
                  شروع کن
                  <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                </Link>

                <button
                  onClick={close}
                  aria-label="بستن تبلیغات"
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/10 text-white/80 transition hover:bg-white/20 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
      {/* فاصله تا نوار تبلیغات روی محتوا نیفتد */}
      <div aria-hidden className="h-24" />
    </>
  );
}