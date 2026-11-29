"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "outline" | "gold" | "destructive";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary:
    "text-white bg-gradient-to-l from-primary via-accent to-primary bg-[length:200%_auto] hover:bg-[position:left] shadow-lg shadow-primary/25 hover:shadow-primary/40",
  gold:
    "text-black bg-gradient-to-l from-amber-300 via-gold to-amber-400 bg-[length:200%_auto] hover:bg-[position:left] shadow-lg shadow-amber-500/25",
  secondary:
    "bg-muted text-foreground hover:bg-primary/10 hover:text-primary",
  outline:
    "border border-border bg-transparent text-foreground hover:border-primary hover:text-primary hover:bg-primary/5",
  ghost: "bg-transparent text-foreground hover:bg-primary/10 hover:text-primary",
  destructive: "bg-red-500/12 text-red-500 border border-red-500/30 hover:bg-red-500/20",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-6 text-sm",
  lg: "h-14 px-8 text-base",
};

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 active:scale-[0.97]",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  ),
);
Button.displayName = "Button";