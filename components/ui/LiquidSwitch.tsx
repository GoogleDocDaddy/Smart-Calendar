"use client";

import { cn } from "@/lib/utils";
import { forwardRef } from "react";

export interface LiquidSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  className?: string;
}

const LiquidSwitch = forwardRef<HTMLButtonElement, LiquidSwitchProps>(
  ({ checked, onChange, label, description, disabled, className }, ref) => {
    return (
      <div className={cn("flex items-center justify-between", className)}>
        {(label || description) && (
          <div className="flex-1 mr-4">
            {label && (
              <p className="text-sm font-medium text-text-primary">{label}</p>
            )}
            {description && (
              <p className="text-xs text-text-tertiary mt-0.5">{description}</p>
            )}
          </div>
        )}
        <button
          ref={ref}
          type="button"
          role="switch"
          aria-checked={checked}
          disabled={disabled}
          onClick={() => onChange(!checked)}
          className={cn(
            `
            relative inline-flex h-7 w-12 flex-shrink-0 cursor-pointer
            rounded-full border-2 border-transparent
            transition-colors duration-200 ease-in-out
            focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue focus-visible:ring-offset-2 focus-visible:ring-offset-surface-primary
            disabled:opacity-50 disabled:cursor-not-allowed
          `,
            checked ? "bg-accent-blue" : "bg-glass-bg border-glass-border"
          )}
        >
          <span
            className={cn(
              `
              pointer-events-none inline-block h-6 w-6
              transform rounded-full bg-white shadow-lg
              ring-0 transition duration-200 ease-in-out
            `,
              checked ? "translate-x-5" : "translate-x-0"
            )}
          />
        </button>
      </div>
    );
  }
);

LiquidSwitch.displayName = "LiquidSwitch";

export { LiquidSwitch };
