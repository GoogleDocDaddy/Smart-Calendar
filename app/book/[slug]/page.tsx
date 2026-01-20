"use client";

import { useState, useEffect, use } from "react";
import { format } from "date-fns";
import { LiquidCard, LiquidButton, LiquidInput, LiquidTextarea, CalendarPicker, TimeSlotPicker } from "@/components/ui";
import { formatDuration, formatCurrency, formatDate } from "@/lib/utils";

interface BookingSettings {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  duration: number;
  price: number | null;
  currency: string;
  requirePayment: boolean;
  timezone: string;
  typeformId: string | null;
}

interface TimeSlot {
  time: string;
  available: boolean;
}

type Step = "date" | "time" | "form" | "confirm";

export default function PublicBookingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const [settings, setSettings] = useState<BookingSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [step, setStep] = useState<Step>("date");
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, [slug]);

  useEffect(() => {
    if (selectedDate) {
      fetchSlots(selectedDate);
    }
  }, [selectedDate]);

  const fetchSettings = async () => {
    try {
      const res = await fetch(`/api/booking/${slug}`);
      if (!res.ok) {
        setError("Booking type not found");
        return;
      }
      const data = await res.json();
      setSettings(data);
    } catch {
      setError("Failed to load booking information");
    } finally {
      setLoading(false);
    }
  };

  const fetchSlots = async (date: Date) => {
    if (!settings) return;

    setSlotsLoading(true);
    setSelectedTime(null);
    try {
      const dateStr = format(date, "yyyy-MM-dd");
      const res = await fetch(`/api/booking/${slug}/availability?date=${dateStr}`);
      const data = await res.json();
      setAvailableSlots(data.slots || []);
    } catch {
      setAvailableSlots([]);
    } finally {
      setSlotsLoading(false);
    }
  };

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
    setStep("time");
  };

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
    setStep("form");
  };

  const handleSubmit = async () => {
    if (!settings || !selectedDate || !selectedTime) return;

    setSubmitting(true);
    try {
      const [hours, minutes] = selectedTime.split(":").map(Number);
      const startTime = new Date(selectedDate);
      startTime.setHours(hours, minutes, 0, 0);

      const res = await fetch(`/api/booking/${slug}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          startTime: startTime.toISOString(),
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          customerName: formData.name,
          customerEmail: formData.email,
          customerPhone: formData.phone || undefined,
          customerNotes: formData.notes || undefined,
        }),
      });

      if (res.ok) {
        const booking = await res.json();
        window.location.href = `/booking/${booking.id}/success`;
      } else {
        const error = await res.json();
        alert(error.error || "Failed to create booking");
      }
    } catch {
      alert("Failed to create booking");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent-blue" />
      </div>
    );
  }

  if (error || !settings) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <LiquidCard className="text-center p-8 max-w-md">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-accent-red/20 flex items-center justify-center">
            <svg className="w-8 h-8 text-accent-red" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-text-primary mb-2">Not Found</h2>
          <p className="text-text-secondary">{error || "This booking page doesn't exist"}</p>
        </LiquidCard>
      </div>
    );
  }

  const formatSelectedTime = (time: string) => {
    const [hours, minutes] = time.split(":");
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="grid lg:grid-cols-5 gap-8">
          {/* Left Column - Info */}
          <div className="lg:col-span-2">
            <LiquidCard className="sticky top-8">
              <div className="mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent-blue to-accent-purple flex items-center justify-center mb-4">
                  <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <h1 className="text-2xl font-semibold text-text-primary">{settings.name}</h1>
                {settings.description && (
                  <p className="text-text-secondary mt-2">{settings.description}</p>
                )}
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-3 text-text-secondary">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>{formatDuration(settings.duration)}</span>
                </div>
                {settings.price && (
                  <div className="flex items-center gap-3 text-text-secondary">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>{formatCurrency(settings.price, settings.currency)}</span>
                  </div>
                )}
                <div className="flex items-center gap-3 text-text-secondary">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>{settings.timezone}</span>
                </div>
              </div>

              {/* Selected Info */}
              {(selectedDate || selectedTime) && (
                <div className="mt-6 pt-6 border-t border-glass-border">
                  <h3 className="text-sm font-medium text-text-tertiary mb-3">Your Selection</h3>
                  {selectedDate && (
                    <p className="text-text-primary font-medium">
                      {formatDate(selectedDate)}
                    </p>
                  )}
                  {selectedTime && (
                    <p className="text-accent-blue font-medium mt-1">
                      {formatSelectedTime(selectedTime)}
                    </p>
                  )}
                </div>
              )}
            </LiquidCard>
          </div>

          {/* Right Column - Booking Flow */}
          <div className="lg:col-span-3">
            <LiquidCard padding="lg">
              {/* Step Indicator */}
              <div className="flex items-center gap-2 mb-8">
                {["date", "time", "form"].map((s, i) => (
                  <div key={s} className="flex items-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                        step === s
                          ? "bg-accent-blue text-white"
                          : ["date", "time", "form"].indexOf(step) > i
                          ? "bg-accent-green text-white"
                          : "bg-glass-bg text-text-tertiary"
                      }`}
                    >
                      {["date", "time", "form"].indexOf(step) > i ? (
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      ) : (
                        i + 1
                      )}
                    </div>
                    {i < 2 && (
                      <div className="w-12 h-0.5 bg-glass-border mx-2" />
                    )}
                  </div>
                ))}
              </div>

              {/* Date Selection */}
              {step === "date" && (
                <div className="animate-fade-in">
                  <h2 className="text-lg font-semibold text-text-primary mb-6">Select a Date</h2>
                  <CalendarPicker
                    selectedDate={selectedDate}
                    onSelect={handleDateSelect}
                    minDate={new Date()}
                  />
                </div>
              )}

              {/* Time Selection */}
              {step === "time" && (
                <div className="animate-fade-in">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-text-primary">Select a Time</h2>
                    <button
                      onClick={() => setStep("date")}
                      className="text-sm text-accent-blue hover:text-accent-blue/80"
                    >
                      Change date
                    </button>
                  </div>
                  {slotsLoading ? (
                    <div className="py-12 text-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent-blue mx-auto" />
                    </div>
                  ) : (
                    <TimeSlotPicker
                      slots={availableSlots}
                      selectedSlot={selectedTime}
                      onSelect={handleTimeSelect}
                    />
                  )}
                </div>
              )}

              {/* Customer Form */}
              {step === "form" && (
                <div className="animate-fade-in">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-text-primary">Your Details</h2>
                    <button
                      onClick={() => setStep("time")}
                      className="text-sm text-accent-blue hover:text-accent-blue/80"
                    >
                      Change time
                    </button>
                  </div>
                  <div className="space-y-4">
                    <LiquidInput
                      label="Name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Your full name"
                      required
                    />
                    <LiquidInput
                      label="Email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="you@example.com"
                      required
                    />
                    <LiquidInput
                      label="Phone (optional)"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+1 (555) 000-0000"
                    />
                    <LiquidTextarea
                      label="Notes (optional)"
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      placeholder="Anything you'd like us to know..."
                      rows={3}
                    />
                    <LiquidButton
                      variant="primary"
                      className="w-full mt-6"
                      onClick={handleSubmit}
                      loading={submitting}
                      disabled={!formData.name || !formData.email}
                    >
                      {settings.requirePayment && settings.price
                        ? `Continue to Payment (${formatCurrency(settings.price, settings.currency)})`
                        : "Confirm Booking"}
                    </LiquidButton>
                  </div>
                </div>
              )}
            </LiquidCard>
          </div>
        </div>
      </div>
    </div>
  );
}
