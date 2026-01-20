"use client";

import { useState, useEffect, use } from "react";
import { LiquidCard, LiquidButton } from "@/components/ui";
import { formatDate, formatDuration, formatCurrency } from "@/lib/utils";

interface Booking {
  id: string;
  startTime: string;
  endTime: string;
  timezone: string;
  customerName: string;
  customerEmail: string;
  status: string;
  amount: number | null;
  currency: string | null;
  bookingSettings: {
    name: string;
    duration: number;
  };
  teamMember: {
    name: string;
    email: string;
  } | null;
}

export default function BookingSuccessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In a real app, fetch booking details
    // For now, we'll show a generic success message
    setLoading(false);
  }, [id]);

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(date);
  };

  const generateGoogleCalendarUrl = () => {
    if (!booking) return "#";

    const startTime = new Date(booking.startTime);
    const endTime = new Date(booking.endTime);

    const formatForGoogle = (date: Date) => {
      return date.toISOString().replace(/-|:|\.\d+/g, "");
    };

    const params = new URLSearchParams({
      action: "TEMPLATE",
      text: booking.bookingSettings.name,
      dates: `${formatForGoogle(startTime)}/${formatForGoogle(endTime)}`,
      details: `Booking with ${booking.teamMember?.name || "our team"}`,
    });

    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent-blue" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <LiquidCard className="max-w-md w-full text-center" padding="lg">
        {/* Animated Checkmark */}
        <div className="mb-6">
          <div className="w-20 h-20 mx-auto rounded-full bg-accent-green/20 flex items-center justify-center">
            <svg className="w-12 h-12" viewBox="0 0 52 52">
              <circle
                className="checkmark-circle"
                cx="26"
                cy="26"
                r="25"
                fill="none"
              />
              <path
                className="checkmark-check"
                d="M14.1 27.2l7.1 7.2 16.7-16.8"
                fill="none"
              />
            </svg>
          </div>
        </div>

        <h1 className="text-2xl font-semibold text-text-primary mb-2">
          Booking Confirmed!
        </h1>
        <p className="text-text-secondary mb-8">
          We've sent a confirmation email to your inbox with all the details.
        </p>

        {/* Booking Details Card */}
        <div className="bg-glass-bg rounded-xl p-6 text-left mb-8">
          <h3 className="font-medium text-text-primary mb-4">Booking Details</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-text-secondary">Confirmation #</span>
              <span className="text-text-primary font-mono">{id.slice(0, 8).toUpperCase()}</span>
            </div>
            {booking && (
              <>
                <div className="flex justify-between">
                  <span className="text-text-secondary">Date</span>
                  <span className="text-text-primary">
                    {formatDate(new Date(booking.startTime))}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-secondary">Time</span>
                  <span className="text-text-primary">
                    {formatTime(booking.startTime)} - {formatTime(booking.endTime)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-secondary">Duration</span>
                  <span className="text-text-primary">
                    {formatDuration(booking.bookingSettings.duration)}
                  </span>
                </div>
                {booking.teamMember && (
                  <div className="flex justify-between">
                    <span className="text-text-secondary">With</span>
                    <span className="text-text-primary">{booking.teamMember.name}</span>
                  </div>
                )}
                {booking.amount && (
                  <div className="flex justify-between pt-3 border-t border-glass-border">
                    <span className="text-text-secondary">Total Paid</span>
                    <span className="text-accent-green font-medium">
                      {formatCurrency(booking.amount, booking.currency || "USD")}
                    </span>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <LiquidButton
            variant="primary"
            className="w-full"
            onClick={() => window.open(generateGoogleCalendarUrl(), "_blank")}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Add to Google Calendar
          </LiquidButton>
          <LiquidButton
            variant="ghost"
            className="w-full"
            onClick={() => window.location.href = "/"}
          >
            Back to Home
          </LiquidButton>
        </div>

        {/* Footer Note */}
        <p className="text-xs text-text-tertiary mt-8">
          Need to reschedule or cancel? Use the link in your confirmation email.
        </p>
      </LiquidCard>
    </div>
  );
}
