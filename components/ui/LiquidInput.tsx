"use client";

import { cn } from "@/lib/utils";
import { InputHTMLAttributes, forwardRef, ReactNode } from "react";

export interface LiquidInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const LiquidInput = forwardRef<HTMLInputElement, LiquidInputProps>(
  ({ className, label, error, hint, leftIcon, rightIcon, type = "text", ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-text-secondary mb-2">
            {label}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary">
              {leftIcon}
            </div>
          )}
          <input
            ref={ref}
            type={type}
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
            `,
              leftIcon && "pl-10",
              rightIcon && "pr-10",
              error && "border-accent-red focus:border-accent-red focus:ring-accent-red/20",
              className
            )}
            {...props}
          />
          {rightIcon && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary">
              {rightIcon}
            </div>
          )}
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

LiquidInput.displayName = "LiquidInput";

export { LiquidInput };
