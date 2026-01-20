"use client";

import { LiquidSwitch, LiquidButton } from "@/components/ui";

interface TimeRange {
  start: string;
  end: string;
}

interface WeeklyAvailability {
  sunday: TimeRange[];
  monday: TimeRange[];
  tuesday: TimeRange[];
  wednesday: TimeRange[];
  thursday: TimeRange[];
  friday: TimeRange[];
  saturday: TimeRange[];
}

interface AvailabilityTabProps {
  availability: WeeklyAvailability;
  onChange: (availability: WeeklyAvailability) => void;
}

const DAYS: { key: keyof WeeklyAvailability; label: string }[] = [
  { key: "monday", label: "Monday" },
  { key: "tuesday", label: "Tuesday" },
  { key: "wednesday", label: "Wednesday" },
  { key: "thursday", label: "Thursday" },
  { key: "friday", label: "Friday" },
  { key: "saturday", label: "Saturday" },
  { key: "sunday", label: "Sunday" },
];

const TIME_OPTIONS = Array.from({ length: 48 }, (_, i) => {
  const hours = Math.floor(i / 2);
  const minutes = i % 2 === 0 ? "00" : "30";
  const time = `${hours.toString().padStart(2, "0")}:${minutes}`;
  const displayHour = hours % 12 || 12;
  const ampm = hours < 12 ? "AM" : "PM";
  return { value: time, label: `${displayHour}:${minutes} ${ampm}` };
});

export function AvailabilityTab({ availability, onChange }: AvailabilityTabProps) {
  const toggleDay = (day: keyof WeeklyAvailability) => {
    const isEnabled = availability[day].length > 0;
    onChange({
      ...availability,
      [day]: isEnabled ? [] : [{ start: "09:00", end: "17:00" }],
    });
  };

  const updateTimeRange = (
    day: keyof WeeklyAvailability,
    index: number,
    field: "start" | "end",
    value: string
  ) => {
    const newRanges = [...availability[day]];
    newRanges[index] = { ...newRanges[index], [field]: value };
    onChange({ ...availability, [day]: newRanges });
  };

  const addTimeRange = (day: keyof WeeklyAvailability) => {
    const lastRange = availability[day][availability[day].length - 1];
    const newStart = lastRange ? lastRange.end : "09:00";
    onChange({
      ...availability,
      [day]: [...availability[day], { start: newStart, end: "17:00" }],
    });
  };

  const removeTimeRange = (day: keyof WeeklyAvailability, index: number) => {
    const newRanges = availability[day].filter((_, i) => i !== index);
    onChange({ ...availability, [day]: newRanges });
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-text-primary mb-2">Weekly Schedule</h3>
        <p className="text-sm text-text-secondary mb-6">
          Set your regular availability for each day of the week
        </p>
      </div>

      <div className="space-y-4">
        {DAYS.map(({ key, label }) => {
          const dayRanges = availability[key];
          const isEnabled = dayRanges.length > 0;

          return (
            <div
              key={key}
              className="p-4 bg-glass-bg rounded-xl border border-glass-border"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="font-medium text-text-primary">{label}</span>
                <LiquidSwitch
                  checked={isEnabled}
                  onChange={() => toggleDay(key)}
                />
              </div>

              {isEnabled && (
                <div className="space-y-3">
                  {dayRanges.map((range, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <select
                        value={range.start}
                        onChange={(e) =>
                          updateTimeRange(key, index, "start", e.target.value)
                        }
                        className="flex-1 px-3 py-2 bg-glass-bg border border-glass-border rounded-lg text-sm text-text-primary focus:outline-none focus:border-accent-blue"
                      >
                        {TIME_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value} className="bg-surface-secondary">
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <span className="text-text-tertiary">to</span>
                      <select
                        value={range.end}
                        onChange={(e) =>
                          updateTimeRange(key, index, "end", e.target.value)
                        }
                        className="flex-1 px-3 py-2 bg-glass-bg border border-glass-border rounded-lg text-sm text-text-primary focus:outline-none focus:border-accent-blue"
                      >
                        {TIME_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value} className="bg-surface-secondary">
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      {dayRanges.length > 1 && (
                        <button
                          onClick={() => removeTimeRange(key, index)}
                          className="p-1.5 text-text-tertiary hover:text-accent-red transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    onClick={() => addTimeRange(key)}
                    className="flex items-center gap-1 text-sm text-accent-blue hover:text-accent-blue/80 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Add time range
                  </button>
                </div>
              )}

              {!isEnabled && (
                <p className="text-sm text-text-tertiary">Unavailable</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
