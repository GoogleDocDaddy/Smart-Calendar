"use client";

import { useState, useEffect, use } from "react";
import { LiquidButton, LiquidCard, Modal, LiquidInput } from "@/components/ui";
import { formatDuration, formatCurrency, generateSlug } from "@/lib/utils";

interface BookingSettings {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  duration: number;
  price: number | null;
  currency: string;
  isActive: boolean;
  _count: {
    bookings: number;
  };
}

export default function ExperienceDashboard({
  params,
}: {
  params: Promise<{ experienceId: string }>;
}) {
  const { experienceId } = use(params);
  const [settings, setSettings] = useState<BookingSettings[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newBookingType, setNewBookingType] = useState({
    name: "",
    slug: "",
    duration: 30,
    price: "",
  });

  useEffect(() => {
    fetchSettings();
  }, [experienceId]);

  const fetchSettings = async () => {
    try {
      const res = await fetch(`/api/admin/settings?experienceId=${experienceId}`);
      const data = await res.json();
      setSettings(data);
    } catch (error) {
      console.error("Error fetching settings:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleNameChange = (name: string) => {
    setNewBookingType({
      ...newBookingType,
      name,
      slug: generateSlug(name),
    });
  };

  const handleCreate = async () => {
    if (!newBookingType.name || !newBookingType.slug) return;

    setCreating(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newBookingType,
          price: newBookingType.price ? parseFloat(newBookingType.price) : null,
          whopExperienceId: experienceId,
        }),
      });

      if (res.ok) {
        const created = await res.json();
        setSettings([created, ...settings]);
        setShowCreateModal(false);
        setNewBookingType({ name: "", slug: "", duration: 30, price: "" });
      }
    } catch (error) {
      console.error("Error creating booking type:", error);
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent-blue" />
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-text-primary">Booking Types</h1>
            <p className="text-text-secondary mt-1">
              Manage your booking types and availability
            </p>
          </div>
          <LiquidButton
            variant="primary"
            onClick={() => setShowCreateModal(true)}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Booking Type
          </LiquidButton>
        </div>

        {/* Booking Types List */}
        {settings.length === 0 ? (
          <LiquidCard className="text-center py-16">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-glass-bg flex items-center justify-center">
              <svg className="w-8 h-8 text-text-tertiary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-text-primary mb-2">
              No booking types yet
            </h3>
            <p className="text-text-secondary mb-6">
              Create your first booking type to start accepting appointments
            </p>
            <LiquidButton
              variant="primary"
              onClick={() => setShowCreateModal(true)}
            >
              Create Booking Type
            </LiquidButton>
          </LiquidCard>
        ) : (
          <div className="space-y-4">
            {settings.map((item) => (
              <LiquidCard
                key={item.id}
                hover
                className="flex items-center justify-between"
                onClick={() => window.location.href = `/settings/${item.id}`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-3 h-3 rounded-full ${item.isActive ? "bg-accent-green" : "bg-text-disabled"}`} />
                  <div>
                    <h3 className="font-medium text-text-primary">{item.name}</h3>
                    <p className="text-sm text-text-secondary">
                      {formatDuration(item.duration)}
                      {item.price && ` · ${formatCurrency(item.price, item.currency)}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-text-tertiary">
                    {item._count.bookings} booking{item._count.bookings !== 1 ? "s" : ""}
                  </span>
                  <svg className="w-5 h-5 text-text-tertiary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </LiquidCard>
            ))}
          </div>
        )}

        {/* Create Modal */}
        <Modal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          title="Create Booking Type"
          description="Set up a new type of appointment"
        >
          <div className="space-y-4">
            <LiquidInput
              label="Name"
              placeholder="e.g., Strategy Call, Demo Meeting"
              value={newBookingType.name}
              onChange={(e) => handleNameChange(e.target.value)}
            />
            <LiquidInput
              label="URL Slug"
              placeholder="strategy-call"
              value={newBookingType.slug}
              onChange={(e) =>
                setNewBookingType({ ...newBookingType, slug: e.target.value })
              }
              hint={`Your booking URL: /book/${newBookingType.slug || "your-slug"}`}
            />
            <div className="grid grid-cols-2 gap-4">
              <LiquidInput
                label="Duration (minutes)"
                type="number"
                value={newBookingType.duration}
                onChange={(e) =>
                  setNewBookingType({
                    ...newBookingType,
                    duration: parseInt(e.target.value) || 30,
                  })
                }
              />
              <LiquidInput
                label="Price (optional)"
                type="number"
                placeholder="0.00"
                value={newBookingType.price}
                onChange={(e) =>
                  setNewBookingType({ ...newBookingType, price: e.target.value })
                }
              />
            </div>
            <div className="flex gap-3 pt-4">
              <LiquidButton
                variant="ghost"
                className="flex-1"
                onClick={() => setShowCreateModal(false)}
              >
                Cancel
              </LiquidButton>
              <LiquidButton
                variant="primary"
                className="flex-1"
                onClick={handleCreate}
                loading={creating}
                disabled={!newBookingType.name || !newBookingType.slug}
              >
                Create
              </LiquidButton>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  );
}
