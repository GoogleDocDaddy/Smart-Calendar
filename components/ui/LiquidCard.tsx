"use client";

import { cn } from "@/lib/utils";
import { HTMLAttributes, forwardRef } from "react";

export interface LiquidCardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "elevated" | "subtle";
  hover?: boolean;
  padding?: "none" | "sm" | "md" | "lg";
}

const LiquidCard = forwardRef<HTMLDivElement, LiquidCardProps>(
  ({ className, variant = "default", hover = false, padding = "md", children, ...props }, ref) => {
    const baseStyles = `
      backdrop-blur-xl border rounded-2xl
      transition-all duration-200
    `;

    const variants = {
      default: `
        bg-glass-bg border-glass-border
        shadow-glass
      `,
      elevated: `
        bg-glass-hover border-glass-border
        shadow-glass-lg
      `,
      subtle: `
        bg-glass-bg/50 border-glass-border/50
        shadow-glass-sm
      `,
    };

    const hoverStyles = hover
      ? "hover:bg-glass-hover hover:border-[rgba(255,255,255,0.18)] hover:-translate-y-0.5 cursor-pointer"
      : "";

    const paddings = {
      none: "",
      sm: "p-4",
      md: "p-6",
      lg: "p-8",
    };

    return (
      <div
        ref={ref}
        className={cn(baseStyles, variants[variant], hoverStyles, paddings[padding], className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

LiquidCard.displayName = "LiquidCard";

export { LiquidCard };
