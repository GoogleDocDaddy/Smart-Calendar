"use client";

import { cn } from "@/lib/utils";
import { TextareaHTMLAttributes, forwardRef } from "react";

export interface LiquidTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

const LiquidTextarea = forwardRef<HTMLTextAreaElement, LiquidTextareaProps>(
  ({ className, label, error, hint, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-text-secondary mb-2">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          className={cn(
            `
            w-full px-4 py-3
            bg-glass-bg backdrop-blur-md
            border border-glass-border rounded-xl
            text-text-primary text-sm
            placeholder:text-text-tertiary
            transition-all duration-200
            hover:border-[rgba(255,255,255,0.18)]
            focus:outline-none focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/20
            disabled:opacity-50 disabled:cursor-not-allowed
            resize-none
          `,
            error && "border-accent-red focus:border-accent-red focus:ring-accent-red/20",
            className
          )}
          {...props}
        />
        {error && (
          <p className="mt-1.5 text-xs text-accent-red">{error}</p>
        )}
        {hint && !error && (
          <p className="mt-1.5 text-xs text-text-tertiary">{hint}</p>
        )}
      </div>
    );
  }
);

LiquidTextarea.displayName = "LiquidTextarea";

export { LiquidTextarea };
