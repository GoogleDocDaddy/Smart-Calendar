"use client";

import { cn } from "@/lib/utils";
import { SelectHTMLAttributes, forwardRef } from "react";

export interface LiquidSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  options: { value: string; label: string }[];
}

const LiquidSelect = forwardRef<HTMLSelectElement, LiquidSelectProps>(
  ({ className, label, error, hint, options, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-text-secondary mb-2">
            {label}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            className={cn(
              `
              w-full px-4 py-3 pr-10
              bg-glass-bg backdrop-blur-md
              border border-glass-border rounded-xl
              text-text-primary text-sm
              transition-all duration-200
              hover:border-[rgba(255,255,255,0.18)]
              focus:outline-none focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/20
              disabled:opacity-50 disabled:cursor-not-allowed
              appearance-none cursor-pointer
            `,
              error && "border-accent-red focus:border-accent-red focus:ring-accent-red/20",
              className
            )}
            {...props}
          >
            {options.map((option) => (
              <option key={option.value} value={option.value} className="bg-surface-secondary">
                {option.label}
              </option>
            ))}
          </select>
          <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-text-tertiary">
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>
        </div>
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

LiquidSelect.displayName = "LiquidSelect";

export { LiquidSelect };
