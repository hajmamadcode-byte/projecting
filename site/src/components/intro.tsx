"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles } from "lucide-react";

/**
 * مقدمه کوتاه و لوکس که فقط یک‌بار در هر نشست نمایش داده می‌شود.
 * سبک و سریع است تا تجربه کاربری کند نشود.
 */
export function Intro() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    const seen = sessionStorage.getItem("arman_intro_seen");
    if (seen) return;
    setShow(true);
    sessionStorage.setItem("arman_intro_seen", "1");
    const t = setTimeout(() => setShow(false), 1600);
    return () => clearTimeout(t);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-[100] grid place-items-center bg-background"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.5 } }}
        >
          <div className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/25 blur-[100px]" />
          </div>

          <div className="flex flex-col items-center">
            <motion.span
              initial={{ scale: 0.6, rotate: -30, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="grid h-20 w-20 place-items-center rounded-3xl bg-gradient-to-br from-primary to-accent text-white shadow-2xl shadow-primary/40"
            >
              <Sparkles className="h-10 w-10" />
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.5 }}
              className="mt-6 text-2xl font-black"
            >
              آرمان <span className="text-gradient">وب</span>
            </motion.h1>

            <motion.div
              initial={{ width: 0 }}
              animate={{ width: 160 }}
              transition={{ delay: 0.4, duration: 1.0, ease: "easeInOut" }}
              className="mt-5 h-1 overflow-hidden rounded-full bg-muted"
            >
              <div className="h-full w-full bg-gradient-to-l from-primary to-accent" />
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}