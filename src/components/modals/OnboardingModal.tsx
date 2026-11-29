"use client";

import React, { useState } from "react";
import { Modal, Button, Chip } from "@/components/ui/primitives";
import { Pando } from "@/components/pando/Pando";
import { useNestStore } from "@/store/useNestStore";
import { Shuffle, Rocket } from "lucide-react";

const PRESET_GOALS = [
  "Crack my exams & stay consistent",
  "Master DSA & System Design",
  "Read more books & take notes",
  "Build calm daily study habits",
];

function makeAnonymousHandle() {
  const adj = ["Calm", "Silent", "Swift", "Cozy", "Bright", "Zen"][Math.floor(Math.random() * 6)];
  const num = Math.floor(100 + Math.random() * 900);
  return `${adj}Panda-${num}`;
}

export function OnboardingModal() {
  const { hasOnboarded, completeOnboarding } = useNestStore();
  const [name, setName] = useState("");
  const [goal, setGoal] = useState(PRESET_GOALS[0]);

  if (hasOnboarded) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    completeOnboarding(name.trim() || makeAnonymousHandle(), goal);
  };

  return (
    <Modal open={!hasOnboarded} onClose={() => completeOnboarding(makeAnonymousHandle(), goal)}>
      <form onSubmit={handleSubmit} className="flex flex-col items-center text-center gap-4">
        <Pando state="happy" outfit="sage-hoodie" size={135} />
        <div>
          <h2 className="font-display text-2xl font-bold">Welcome to Nest</h2>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            All data stays locally in your browser. Start fresh at Level 1.
          </p>
        </div>

        <div className="w-full text-left space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold">Nickname (or anonymous handle)</label>
            <button
              type="button"
              onClick={() => setName(makeAnonymousHandle())}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--purple)] hover:underline cursor-pointer"
            >
              <Shuffle className="w-3 h-3" /> Randomize
            </button>
          </div>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Leave blank for anonymous handle"
            autoFocus
            className="w-full rounded-2xl bg-[var(--bg-soft)] border border-[var(--card-border)] px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[var(--primary)]"
          />
        </div>

        <div className="w-full text-left space-y-2">
          <label className="text-xs font-bold">Your main focus right now</label>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_GOALS.map((g) => (
              <Chip key={g} active={goal === g} onClick={() => setGoal(g)}>
                {g}
              </Chip>
            ))}
          </div>
        </div>

        <Button type="submit" className="w-full mt-1">
          <Rocket className="w-4 h-4" /> Start My Journey
        </Button>
      </form>
    </Modal>
  );
}
