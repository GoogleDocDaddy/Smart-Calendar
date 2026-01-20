"use client";

import { useState } from "react";
import { LiquidCard, LiquidButton, LiquidInput, LiquidSwitch, Modal } from "@/components/ui";

interface TeamMember {
  id: string;
  name: string;
  email: string;
  weight: number;
  isActive: boolean;
}

interface TeamTabProps {
  roundRobin: boolean;
  teamMembers: TeamMember[];
  onRoundRobinChange: (enabled: boolean) => void;
  onTeamMembersChange: (members: TeamMember[]) => void;
  settingsId: string;
}

export function TeamTab({
  roundRobin,
  teamMembers,
  onRoundRobinChange,
  onTeamMembersChange,
  settingsId,
}: TeamTabProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newMember, setNewMember] = useState({ name: "", email: "", weight: 1 });
  const [saving, setSaving] = useState(false);

  const handleAddMember = async () => {
    if (!newMember.name || !newMember.email) return;

    setSaving(true);
    try {
      // In a real app, this would call an API endpoint
      const tempId = `temp-${Date.now()}`;
      onTeamMembersChange([
        ...teamMembers,
        { ...newMember, id: tempId, isActive: true },
      ]);
      setShowAddModal(false);
      setNewMember({ name: "", email: "", weight: 1 });
    } finally {
      setSaving(false);
    }
  };

  const toggleMemberActive = (memberId: string) => {
    onTeamMembersChange(
      teamMembers.map((m) =>
        m.id === memberId ? { ...m, isActive: !m.isActive } : m
      )
    );
  };

  const updateMemberWeight = (memberId: string, weight: number) => {
    onTeamMembersChange(
      teamMembers.map((m) =>
        m.id === memberId ? { ...m, weight } : m
      )
    );
  };

  const removeMember = (memberId: string) => {
    onTeamMembersChange(teamMembers.filter((m) => m.id !== memberId));
  };

  return (
    <div className="space-y-6">
      {/* Round Robin Toggle */}
      <LiquidCard>
        <LiquidSwitch
          label="Enable Round Robin"
          description="Automatically distribute bookings among team members based on weight"
          checked={roundRobin}
          onChange={onRoundRobinChange}
        />
      </LiquidCard>

      {roundRobin && (
        <>
          {/* Info Box */}
          <div className="p-4 bg-accent-blue/10 border border-accent-blue/20 rounded-xl">
            <div className="flex items-start gap-3">
              <svg className="w-5 h-5 text-accent-blue flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className="text-sm">
                <p className="text-text-primary font-medium">How Round Robin Works</p>
                <p className="text-text-secondary mt-1">
                  Bookings are assigned to team members based on their weight. A member with weight 2 will receive twice as many bookings as a member with weight 1.
                </p>
              </div>
            </div>
          </div>

          {/* Team Members List */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-text-primary">Team Members</h3>
              <LiquidButton size="sm" onClick={() => setShowAddModal(true)}>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add Member
              </LiquidButton>
            </div>

            {teamMembers.length === 0 ? (
              <LiquidCard className="text-center py-8">
                <p className="text-text-secondary">No team members added yet</p>
              </LiquidCard>
            ) : (
              <div className="space-y-3">
                {teamMembers.map((member) => (
                  <LiquidCard key={member.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full bg-gradient-to-br from-accent-purple to-accent-pink flex items-center justify-center text-white font-medium ${!member.isActive && "opacity-50"}`}>
                        {member.name.charAt(0).toUpperCase()}
                      </div>
                      <div className={!member.isActive ? "opacity-50" : ""}>
                        <p className="font-medium text-text-primary">{member.name}</p>
                        <p className="text-sm text-text-secondary">{member.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-text-secondary">Weight:</span>
                        <select
                          value={member.weight}
                          onChange={(e) => updateMemberWeight(member.id, parseInt(e.target.value))}
                          className="px-2 py-1 bg-glass-bg border border-glass-border rounded-lg text-sm text-text-primary"
                        >
                          {[1, 2, 3, 4, 5].map((w) => (
                            <option key={w} value={w} className="bg-surface-secondary">
                              {w}
                            </option>
                          ))}
                        </select>
                      </div>
                      <LiquidSwitch
                        checked={member.isActive}
                        onChange={() => toggleMemberActive(member.id)}
                      />
                      <button
                        onClick={() => removeMember(member.id)}
                        className="p-1.5 text-text-tertiary hover:text-accent-red transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </LiquidCard>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* Add Member Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add Team Member"
      >
        <div className="space-y-4">
          <LiquidInput
            label="Name"
            value={newMember.name}
            onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
            placeholder="John Smith"
          />
          <LiquidInput
            label="Email"
            type="email"
            value={newMember.email}
            onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
            placeholder="john@example.com"
          />
          <LiquidInput
            label="Weight"
            type="number"
            min={1}
            max={5}
            value={newMember.weight}
            onChange={(e) => setNewMember({ ...newMember, weight: parseInt(e.target.value) || 1 })}
            hint="Higher weight = more bookings assigned"
          />
          <div className="flex gap-3 pt-4">
            <LiquidButton
              variant="ghost"
              className="flex-1"
              onClick={() => setShowAddModal(false)}
            >
              Cancel
            </LiquidButton>
            <LiquidButton
              variant="primary"
              className="flex-1"
              onClick={handleAddMember}
              loading={saving}
              disabled={!newMember.name || !newMember.email}
            >
              Add Member
            </LiquidButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}
