"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CopyIcon, CheckIcon, ServerIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

/** باکس IP سرور با قابلیت کپی با یک کلیک */
export function CopyIp({ ip, large = false }: { ip: string; large?: boolean }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(ip);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = ip;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div
      className={cn(
        "glass glow-primary flex items-center gap-3 rounded-2xl p-2",
        large ? "max-w-xl" : "max-w-md",
      )}
    >
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/20 text-primary">
        <ServerIcon className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1 text-right">
        <p className="text-[11px] text-muted-foreground">آی‌پی سرور</p>
        <p className="truncate font-mono text-sm font-bold tracking-wide" dir="ltr">
          {ip}
        </p>
      </div>
      <Button size="sm" onClick={copy} className="shrink-0">
        {copied ? <CheckIcon className="h-4 w-4" /> : <CopyIcon className="h-4 w-4" />}
        {copied ? "کپی شد!" : "کپی کن"}
      </Button>
    </div>
  );
}
