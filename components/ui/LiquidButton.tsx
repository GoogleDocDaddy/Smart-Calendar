"use client";

import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes, forwardRef } from "react";

export interface LiquidButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "primary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

const LiquidButton = forwardRef<HTMLButtonElement, LiquidButtonProps>(
  ({ className, variant = "default", size = "md", loading, children, disabled, ...props }, ref) => {
    const baseStyles = `
      inline-flex items-center justify-center gap-2
      font-medium transition-all duration-200
      focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue focus-visible:ring-offset-2 focus-visible:ring-offset-surface-primary
      disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
      relative overflow-hidden
    `;

    const variants = {
      default: `
        bg-glass-bg backdrop-blur-md border border-glass-border
        hover:bg-glass-hover hover:border-glass-border hover:-translate-y-0.5
        active:bg-glass-active active:translate-y-0
      `,
      primary: `
        bg-gradient-to-r from-accent-blue to-accent-purple border-0
        shadow-glow hover:shadow-[0_0_40px_rgba(0,122,255,0.4)]
        hover:-translate-y-0.5 hover:brightness-110
        active:translate-y-0
      `,
      ghost: `
        bg-transparent border-0
        hover:bg-glass-bg
        active:bg-glass-hover
      `,
      danger: `
        bg-accent-red/20 border border-accent-red/30
        hover:bg-accent-red/30 hover:-translate-y-0.5
        active:bg-accent-red/40 active:translate-y-0
      `,
    };

    const sizes = {
      sm: "px-3 py-1.5 text-sm rounded-lg",
      md: "px-4 py-2.5 text-sm rounded-xl",
      lg: "px-6 py-3 text-base rounded-xl",
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        disabled={disabled || loading}
        {...props}
      >
        {loading && (
          <svg
            className="animate-spin h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        )}
        {children}
        {variant === "primary" && (
          <span className="absolute inset-0 overflow-hidden rounded-xl">
            <span className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/10 to-transparent" />
          </span>
        )}
      </button>
    );
  }
);

LiquidButton.displayName = "LiquidButton";

export { LiquidButton };
