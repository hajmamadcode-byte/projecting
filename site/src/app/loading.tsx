import { Sparkles } from "lucide-react";

/** حالت بارگذاری سراسری */
export default function Loading() {
  return (
    <div className="grid min-h-screen place-items-center">
      <div className="flex flex-col items-center gap-4">
        <span className="grid h-16 w-16 animate-pulse place-items-center rounded-3xl bg-gradient-to-br from-primary to-accent text-white">
          <Sparkles className="h-8 w-8" />
        </span>
        <div className="h-1.5 w-40 overflow-hidden rounded-full bg-muted">
          <div className="h-full w-1/2 animate-shimmer rounded-full bg-gradient-to-l from-primary to-accent" />
        </div>
      </div>
    </div>
  );
}