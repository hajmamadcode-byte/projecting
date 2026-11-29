"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, icon, ...props }, ref) => (
    <div className="relative">
      {icon && (
        <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground">
          {icon}
        </span>
      )}
      <input
        ref={ref}
        className={cn(
          "h-12 w-full rounded-2xl border border-border bg-card/60 px-4 text-foreground placeholder:text-muted-foreground/70 transition-all duration-300 focus:border-primary focus:bg-card focus:outline-none focus:ring-4 focus:ring-primary/15",
          icon ? "pr-12" : "",
          className,
        )}
        {...props}
      />
    </div>
  ),
);
Input.displayName = "Input";