"use client";

import { useState, useEffect, use, useCallback } from "react";
import { LiquidButton, LiquidTabs, LiquidCard } from "@/components/ui";
import { GeneralTab, AvailabilityTab, IntegrationsTab, TeamTab } from "@/components/settings";

interface TeamMember {
  id: string;
  name: string;
  email: string;
  weight: number;
  isActive: boolean;
}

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
  availability: Record<string, { start: string; end: string }[]>;
  dateOverrides: Record<string, { start: string; end: string }[]> | null;
  minNotice: number;
  maxAdvance: number;
  slotInterval: number;
  googleCalendarId: string | null;
  ghlApiKey: string | null;
  ghlLocationId: string | null;
  ghlTags: string[];
  typeformId: string | null;
  typeformAccessToken: string | null;
  roundRobin: boolean;
  isActive: boolean;
  teamMembers: TeamMember[];
}

const TABS = [
  { id: "general", label: "General", icon: <SettingsIcon /> },
  { id: "availability", label: "Availability", icon: <CalendarIcon /> },
  { id: "integrations", label: "Integrations", icon: <LinkIcon /> },
  { id: "team", label: "Team", icon: <UsersIcon /> },
];

export default function SettingsPage({
  params,
}: {
  params: Promise<{ settingsId: string }>;
}) {
  const { settingsId } = use(params);
  const [settings, setSettings] = useState<BookingSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("general");
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, [settingsId]);

  const fetchSettings = async () => {
    try {
      const res = await fetch(`/api/admin/settings/${settingsId}`);
      if (res.ok) {
        const data = await res.json();
        setSettings(data);
      }
    } catch (error) {
      console.error("Error fetching settings:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = useCallback((updates: Partial<BookingSettings>) => {
    setSettings((prev) => (prev ? { ...prev, ...updates } : null));
    setHasChanges(true);
  }, []);

  const handleSave = async () => {
    if (!settings) return;

    setSaving(true);
    try {
      const res = await fetch(`/api/admin/settings/${settingsId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });

      if (res.ok) {
        setHasChanges(false);
      }
    } catch (error) {
      console.error("Error saving settings:", error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent-blue" />
      </div>
    );
  }

  if (!settings) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LiquidCard className="text-center p-8">
          <p className="text-text-secondary">Settings not found</p>
        </LiquidCard>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-surface-primary/80 backdrop-blur-xl border-b border-glass-border">
        <div className="max-w-4xl mx-auto px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <a
                href={`/experiences/${settings.id}`}
                className="p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-glass-bg transition-colors"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </a>
              <div>
                <h1 className="text-xl font-semibold text-text-primary">{settings.name}</h1>
                <p className="text-sm text-text-secondary">/book/{settings.slug}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <a
                href={`/book/${settings.slug}`}
                target="_blank"
                className="text-sm text-accent-blue hover:text-accent-blue/80 transition-colors"
              >
                Preview
              </a>
              <LiquidButton
                variant="primary"
                onClick={handleSave}
                loading={saving}
                disabled={!hasChanges}
              >
                {hasChanges ? "Save Changes" : "Saved"}
              </LiquidButton>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-8 py-8">
        <LiquidTabs
          tabs={TABS}
          activeTab={activeTab}
          onChange={setActiveTab}
          className="mb-8"
        />

        <div className="animate-fade-in">
          {activeTab === "general" && (
            <GeneralTab settings={settings} onChange={handleChange} />
          )}
          {activeTab === "availability" && (
            <AvailabilityTab
              availability={settings.availability as Record<string, { start: string; end: string }[]>}
              onChange={(availability) => handleChange({ availability })}
            />
          )}
          {activeTab === "integrations" && (
            <IntegrationsTab settings={settings} onChange={handleChange} />
          )}
          {activeTab === "team" && (
            <TeamTab
              roundRobin={settings.roundRobin}
              teamMembers={settings.teamMembers}
              onRoundRobinChange={(roundRobin) => handleChange({ roundRobin })}
              onTeamMembersChange={(teamMembers) => handleChange({ teamMembers })}
              settingsId={settings.id}
            />
          )}
        </div>
      </div>
    </div>
  );
}

// Icons
function SettingsIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  );
}

function LinkIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
    </svg>
  );
}

function UsersIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
  );
}
