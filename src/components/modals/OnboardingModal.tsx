"use client";

import React, { useState } from "react";
import { Modal, Button, Chip } from "@/components/ui/primitives";
import { Pando } from "@/components/pando/Pando";
import { useNestStore } from "@/store/useNestStore";

const PRESET_GOALS = [
  "Crack my exams & stay consistent",
  "Master DSA & System Design",
  "Read more books & take notes",
  "Build calm daily study habits",
];

export function OnboardingModal() {
  const { hasOnboarded, completeOnboarding } = useNestStore();
  const [name, setName] = useState("");
  const [goal, setGoal] = useState(PRESET_GOALS[0]);

  if (hasOnboarded) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    completeOnboarding(name || "Friend", goal);
  };

  return (
    <Modal open={!hasOnboarded} onClose={() => completeOnboarding("Friend", goal)}>
      <form onSubmit={handleSubmit} className="flex flex-col items-center text-center gap-4">
        <Pando state="happy" outfit="sage-hoodie" size={135} />
        <div>
          <h2 className="font-display text-2xl font-bold">Welcome to Nest! 🐼</h2>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            I&apos;m Pando, your study & wellness buddy. Let&apos;s start fresh at Level 1!
          </p>
        </div>

        <div className="w-full text-left space-y-1.5">
          <label className="text-xs font-bold">What should I call you?</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name (e.g. Dhruv)"
            autoFocus
            className="w-full rounded-2xl bg-[var(--bg-soft)] border border-[var(--card-border)] px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[var(--primary)]"
          />
        </div>

        <div className="w-full text-left space-y-2">
          <label className="text-xs font-bold">Your main focus right now?</label>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_GOALS.map((g) => (
              <Chip key={g} active={goal === g} onClick={() => setGoal(g)}>
                {g}
              </Chip>
            ))}
          </div>
        </div>

        <Button type="submit" className="w-full mt-1">
          Start My Journey 🚀
        </Button>
      </form>
    </Modal>
  );
}
