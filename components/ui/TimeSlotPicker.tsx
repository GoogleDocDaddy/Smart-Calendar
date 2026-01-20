"use client";

import { cn } from "@/lib/utils";

export interface TimeSlot {
  time: string; // e.g., "09:00"
  available: boolean;
}

export interface TimeSlotPickerProps {
  slots: TimeSlot[];
  selectedSlot: string | null;
  onSelect: (slot: string) => void;
  className?: string;
}

export function TimeSlotPicker({
  slots,
  selectedSlot,
  onSelect,
  className,
}: TimeSlotPickerProps) {
  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(":");
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  if (slots.length === 0) {
    return (
      <div className={cn("text-center py-8", className)}>
        <p className="text-text-secondary">No available time slots</p>
      </div>
    );
  }

  return (
    <div className={cn("grid grid-cols-2 sm:grid-cols-3 gap-2", className)}>
      {slots.map((slot) => {
        const isSelected = selectedSlot === slot.time;

        return (
          <button
            key={slot.time}
            onClick={() => slot.available && onSelect(slot.time)}
            disabled={!slot.available}
            className={cn(
              `
              px-4 py-3
              rounded-xl text-sm font-medium
              border transition-all duration-200
              focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue
            `,
              isSelected
                ? "bg-gradient-to-r from-accent-blue to-accent-purple border-transparent text-white shadow-glow"
                : slot.available
                ? "bg-glass-bg border-glass-border text-text-primary hover:bg-glass-hover hover:border-accent-blue/50"
                : "bg-glass-bg/30 border-glass-border/30 text-text-disabled cursor-not-allowed"
            )}
          >
            {formatTime(slot.time)}
          </button>
        );
      })}
    </div>
  );
}
