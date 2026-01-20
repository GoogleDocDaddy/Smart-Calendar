"use client";

import { LiquidInput, LiquidTextarea, LiquidSelect, LiquidSwitch } from "@/components/ui";

interface BookingSettings {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  duration: number;
  bufferBefore: number;
  bufferAfter: number;
  price: number | null;
  currency: string;
  requirePayment: boolean;
  timezone: string;
  minNotice: number;
  maxAdvance: number;
  slotInterval: number;
  isActive: boolean;
}

interface GeneralTabProps {
  settings: BookingSettings;
  onChange: (updates: Partial<BookingSettings>) => void;
}

const TIMEZONES = [
  { value: "America/New_York", label: "Eastern Time (ET)" },
  { value: "America/Chicago", label: "Central Time (CT)" },
  { value: "America/Denver", label: "Mountain Time (MT)" },
  { value: "America/Los_Angeles", label: "Pacific Time (PT)" },
  { value: "America/Phoenix", label: "Arizona (no DST)" },
  { value: "America/Anchorage", label: "Alaska Time (AKT)" },
  { value: "Pacific/Honolulu", label: "Hawaii Time (HT)" },
  { value: "Europe/London", label: "London (GMT/BST)" },
  { value: "Europe/Paris", label: "Central European Time (CET)" },
  { value: "Asia/Tokyo", label: "Japan Standard Time (JST)" },
  { value: "Australia/Sydney", label: "Australian Eastern Time (AET)" },
];

const DURATIONS = [
  { value: "15", label: "15 minutes" },
  { value: "30", label: "30 minutes" },
  { value: "45", label: "45 minutes" },
  { value: "60", label: "1 hour" },
  { value: "90", label: "1.5 hours" },
  { value: "120", label: "2 hours" },
];

const CURRENCIES = [
  { value: "USD", label: "USD ($)" },
  { value: "EUR", label: "EUR (€)" },
  { value: "GBP", label: "GBP (£)" },
  { value: "CAD", label: "CAD ($)" },
  { value: "AUD", label: "AUD ($)" },
];

export function GeneralTab({ settings, onChange }: GeneralTabProps) {
  return (
    <div className="space-y-8">
      {/* Basic Info */}
      <section>
        <h3 className="text-lg font-medium text-text-primary mb-4">Basic Info</h3>
        <div className="space-y-4">
          <LiquidInput
            label="Name"
            value={settings.name}
            onChange={(e) => onChange({ name: e.target.value })}
            placeholder="e.g., Strategy Call"
          />
          <LiquidInput
            label="URL Slug"
            value={settings.slug}
            onChange={(e) => onChange({ slug: e.target.value })}
            hint={`Booking URL: ${typeof window !== 'undefined' ? window.location.origin : ''}/book/${settings.slug}`}
          />
          <LiquidTextarea
            label="Description"
            value={settings.description || ""}
            onChange={(e) => onChange({ description: e.target.value || null })}
            placeholder="Brief description shown to customers..."
            rows={3}
          />
          <LiquidSwitch
            label="Active"
            description="When disabled, customers cannot book this type"
            checked={settings.isActive}
            onChange={(checked) => onChange({ isActive: checked })}
          />
        </div>
      </section>

      {/* Duration & Timing */}
      <section>
        <h3 className="text-lg font-medium text-text-primary mb-4">Duration & Timing</h3>
        <div className="grid grid-cols-2 gap-4">
          <LiquidSelect
            label="Duration"
            value={settings.duration.toString()}
            onChange={(e) => onChange({ duration: parseInt(e.target.value) })}
            options={DURATIONS}
          />
          <LiquidSelect
            label="Slot Interval"
            value={settings.slotInterval.toString()}
            onChange={(e) => onChange({ slotInterval: parseInt(e.target.value) })}
            options={[
              { value: "15", label: "15 minutes" },
              { value: "30", label: "30 minutes" },
              { value: "60", label: "1 hour" },
            ]}
          />
          <LiquidInput
            label="Buffer Before (mins)"
            type="number"
            value={settings.bufferBefore}
            onChange={(e) => onChange({ bufferBefore: parseInt(e.target.value) || 0 })}
          />
          <LiquidInput
            label="Buffer After (mins)"
            type="number"
            value={settings.bufferAfter}
            onChange={(e) => onChange({ bufferAfter: parseInt(e.target.value) || 0 })}
          />
        </div>
      </section>

      {/* Scheduling Rules */}
      <section>
        <h3 className="text-lg font-medium text-text-primary mb-4">Scheduling Rules</h3>
        <div className="grid grid-cols-2 gap-4">
          <LiquidSelect
            label="Timezone"
            value={settings.timezone}
            onChange={(e) => onChange({ timezone: e.target.value })}
            options={TIMEZONES}
          />
          <LiquidInput
            label="Minimum Notice (mins)"
            type="number"
            value={settings.minNotice}
            onChange={(e) => onChange({ minNotice: parseInt(e.target.value) || 0 })}
            hint="How far in advance bookings must be made"
          />
          <LiquidInput
            label="Max Advance (days)"
            type="number"
            value={settings.maxAdvance}
            onChange={(e) => onChange({ maxAdvance: parseInt(e.target.value) || 60 })}
            hint="How far ahead customers can book"
          />
        </div>
      </section>

      {/* Pricing */}
      <section>
        <h3 className="text-lg font-medium text-text-primary mb-4">Pricing</h3>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <LiquidInput
              label="Price"
              type="number"
              value={settings.price || ""}
              onChange={(e) => onChange({ price: e.target.value ? parseFloat(e.target.value) : null })}
              placeholder="0.00"
            />
            <LiquidSelect
              label="Currency"
              value={settings.currency}
              onChange={(e) => onChange({ currency: e.target.value })}
              options={CURRENCIES}
            />
          </div>
          <LiquidSwitch
            label="Require Payment"
            description="Customers must pay before the booking is confirmed"
            checked={settings.requirePayment}
            onChange={(checked) => onChange({ requirePayment: checked })}
          />
        </div>
      </section>
    </div>
  );
}
