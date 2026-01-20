"use client";

import { cn } from "@/lib/utils";
import { ReactNode } from "react";

export interface Tab {
  id: string;
  label: string;
  icon?: ReactNode;
}

export interface LiquidTabsProps {
  tabs: Tab[];
  activeTab: string;
  onChange: (tabId: string) => void;
  className?: string;
}

export function LiquidTabs({ tabs, activeTab, onChange, className }: LiquidTabsProps) {
  return (
    <div
      className={cn(
        "flex gap-1 p-1 bg-glass-bg backdrop-blur-md border border-glass-border rounded-xl",
        className
      )}
    >
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={cn(
            `
            flex-1 flex items-center justify-center gap-2
            px-4 py-2.5 rounded-lg
            text-sm font-medium
            transition-all duration-200
          `,
            activeTab === tab.id
              ? "bg-glass-active text-text-primary"
              : "text-text-secondary hover:text-text-primary hover:bg-glass-bg"
          )}
        >
          {tab.icon}
          {tab.label}
        </button>
      ))}
    </div>
  );
}
