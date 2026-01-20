"use client";

import { useState } from "react";
import { LiquidCard, LiquidButton, LiquidInput, LiquidSelect } from "@/components/ui";

interface IntegrationsTabProps {
  settings: {
    id: string;
    googleCalendarId: string | null;
    ghlApiKey: string | null;
    ghlLocationId: string | null;
    ghlTags: string[];
    typeformId: string | null;
    typeformAccessToken: string | null;
  };
  onChange: (updates: Record<string, unknown>) => void;
}

export function IntegrationsTab({ settings, onChange }: IntegrationsTabProps) {
  const [ghlTesting, setGhlTesting] = useState(false);
  const [ghlConnected, setGhlConnected] = useState(false);
  const [typeformForms, setTypeformForms] = useState<{ id: string; title: string }[]>([]);
  const [typeformLoading, setTypeformLoading] = useState(false);

  const connectGoogle = async () => {
    const res = await fetch(`/api/auth/google?settingsId=${settings.id}`);
    const { url } = await res.json();
    window.location.href = url;
  };

  const testGHLConnection = async () => {
    if (!settings.ghlApiKey || !settings.ghlLocationId) return;

    setGhlTesting(true);
    try {
      const res = await fetch("/api/integrations/ghl/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apiKey: settings.ghlApiKey,
          locationId: settings.ghlLocationId,
        }),
      });
      const data = await res.json();
      setGhlConnected(data.success);
    } catch {
      setGhlConnected(false);
    } finally {
      setGhlTesting(false);
    }
  };

  const loadTypeformForms = async () => {
    if (!settings.typeformAccessToken) return;

    setTypeformLoading(true);
    try {
      const res = await fetch(
        `/api/integrations/typeform/forms?accessToken=${encodeURIComponent(settings.typeformAccessToken)}`
      );
      const data = await res.json();
      setTypeformForms(data.forms || []);
    } catch {
      setTypeformForms([]);
    } finally {
      setTypeformLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Google Calendar */}
      <LiquidCard>
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center flex-shrink-0">
            <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2zm-7 5h5v5h-5v-5z"/>
            </svg>
          </div>
          <div className="flex-1">
            <h3 className="font-medium text-text-primary">Google Calendar</h3>
            <p className="text-sm text-text-secondary mt-1">
              Sync availability and create events automatically
            </p>
            <div className="mt-4">
              {settings.googleCalendarId ? (
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-1 text-sm text-accent-green">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Connected
                  </span>
                  <LiquidButton size="sm" variant="ghost" onClick={connectGoogle}>
                    Reconnect
                  </LiquidButton>
                </div>
              ) : (
                <LiquidButton size="sm" onClick={connectGoogle}>
                  Connect Google Calendar
                </LiquidButton>
              )}
            </div>
          </div>
        </div>
      </LiquidCard>

      {/* GoHighLevel */}
      <LiquidCard>
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-lg">GHL</span>
          </div>
          <div className="flex-1">
            <h3 className="font-medium text-text-primary">GoHighLevel</h3>
            <p className="text-sm text-text-secondary mt-1">
              Create contacts and trigger workflows on booking
            </p>
            <div className="mt-4 space-y-3">
              <LiquidInput
                label="API Key"
                type="password"
                value={settings.ghlApiKey || ""}
                onChange={(e) => onChange({ ghlApiKey: e.target.value || null })}
                placeholder="Enter your GHL API key"
              />
              <LiquidInput
                label="Location ID"
                value={settings.ghlLocationId || ""}
                onChange={(e) => onChange({ ghlLocationId: e.target.value || null })}
                placeholder="Enter your location ID"
              />
              <LiquidInput
                label="Tags (comma separated)"
                value={settings.ghlTags.join(", ")}
                onChange={(e) =>
                  onChange({
                    ghlTags: e.target.value
                      .split(",")
                      .map((t) => t.trim())
                      .filter(Boolean),
                  })
                }
                placeholder="booking, calendar"
              />
              <div className="flex items-center gap-2">
                <LiquidButton
                  size="sm"
                  onClick={testGHLConnection}
                  loading={ghlTesting}
                  disabled={!settings.ghlApiKey || !settings.ghlLocationId}
                >
                  Test Connection
                </LiquidButton>
                {ghlConnected && (
                  <span className="flex items-center gap-1 text-sm text-accent-green">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Connected
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </LiquidCard>

      {/* Typeform */}
      <LiquidCard>
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0">
            <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
            </svg>
          </div>
          <div className="flex-1">
            <h3 className="font-medium text-text-primary">Typeform</h3>
            <p className="text-sm text-text-secondary mt-1">
              Embed a Typeform to collect additional info before booking
            </p>
            <div className="mt-4 space-y-3">
              <LiquidInput
                label="Access Token"
                type="password"
                value={settings.typeformAccessToken || ""}
                onChange={(e) => onChange({ typeformAccessToken: e.target.value || null })}
                placeholder="Enter your Typeform access token"
              />
              <LiquidButton
                size="sm"
                onClick={loadTypeformForms}
                loading={typeformLoading}
                disabled={!settings.typeformAccessToken}
              >
                Load Forms
              </LiquidButton>
              {typeformForms.length > 0 && (
                <LiquidSelect
                  label="Select Form"
                  value={settings.typeformId || ""}
                  onChange={(e) => onChange({ typeformId: e.target.value || null })}
                  options={[
                    { value: "", label: "None" },
                    ...typeformForms.map((f) => ({ value: f.id, label: f.title })),
                  ]}
                />
              )}
            </div>
          </div>
        </div>
      </LiquidCard>
    </div>
  );
}
