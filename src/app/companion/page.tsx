"use client";

import React, { useState } from "react";
import { Card, Tabs, ProgressBar } from "@/components/ui/primitives";
import { Pando } from "@/components/pando/Pando";
import { SpeechBubble } from "@/components/pando/SpeechBubble";
import { useNestStore } from "@/store/useNestStore";
import { Sparkles, Bath, Heart, Coffee, Utensils, Apple, CircleDot, Music, Feather } from "lucide-react";

const TAB_ITEMS = {
  care: [
    { label: "Brush Fur", icon: <Sparkles className="w-6 h-6 text-[var(--pink)]" />, action: "clean" as const, bonus: 15 },
    { label: "Warm Bath", icon: <Bath className="w-6 h-6 text-[var(--sky)]" />, action: "clean" as const, bonus: 22 },
    { label: "Cozy Blanket", icon: <Heart className="w-6 h-6 text-[var(--primary)]" />, action: "clean" as const, bonus: 12 },
  ],
  food: [
    { label: "Bamboo Matcha", icon: <Coffee className="w-6 h-6 text-[var(--sage)]" />, action: "feed" as const, bonus: 15 },
    { label: "Honey Dumpling", icon: <Utensils className="w-6 h-6 text-[var(--gold)]" />, action: "feed" as const, bonus: 25 },
    { label: "Berry Bowl", icon: <Apple className="w-6 h-6 text-[var(--primary)]" />, action: "feed" as const, bonus: 18 },
  ],
  play: [
    { label: "Toss Ball", icon: <CircleDot className="w-6 h-6 text-[var(--primary)]" />, action: "play" as const, bonus: 15 },
    { label: "Dance Party", icon: <Music className="w-6 h-6 text-[var(--purple)]" />, action: "play" as const, bonus: 22 },
    { label: "Feather Tickle", icon: <Feather className="w-6 h-6 text-[var(--sky)]" />, action: "play" as const, bonus: 12 },
  ],
};

export default function CompanionPage() {
  const { companionStats, careAction, equippedOutfit, pandoMood, pandoMessage } =
    useNestStore();
  const [tab, setTab] = useState<"care" | "food" | "play">("care");

  const actions = TAB_ITEMS[tab];

  return (
    <div className="max-w-xl mx-auto space-y-6 text-center">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Companion Care</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Each tab has unique ways to feed, play, and pamper Pando!
        </p>
      </div>

      <Tabs
        value={tab}
        onChange={setTab}
        items={[
          { value: "care", label: "Care" },
          { value: "food", label: "Food" },
          { value: "play", label: "Play" },
        ]}
      />

      <Card className="p-6 flex flex-col items-center gap-4 bg-gradient-to-b from-[#FFEAF0] to-[#FFFBF5] dark:from-[#342329] dark:to-[#27242D]">
        <SpeechBubble text={pandoMessage} />
        <Pando state={pandoMood} outfit={equippedOutfit} size={185} />

        <div className="w-full grid grid-cols-3 gap-3 text-left pt-2">
          <div>
            <div className="text-[11px] font-bold mb-1">Happiness {companionStats.happiness}%</div>
            <ProgressBar value={companionStats.happiness} color="var(--pink)" />
          </div>
          <div>
            <div className="text-[11px] font-bold mb-1">Fullness {companionStats.hunger}%</div>
            <ProgressBar value={companionStats.hunger} color="var(--sage)" />
          </div>
          <div>
            <div className="text-[11px] font-bold mb-1">Clean {companionStats.cleanliness}%</div>
            <ProgressBar value={companionStats.cleanliness} color="var(--sky)" />
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-3 gap-3">
        {actions.map((act) => (
          <Card
            key={act.label}
            onClick={() => careAction(act.action, act.label, act.bonus)}
            className="p-4 flex flex-col items-center gap-1.5"
          >
            <span className="p-2 rounded-2xl bg-[var(--bg-soft)]">{act.icon}</span>
            <span className="font-display font-bold text-sm">{act.label}</span>
            <span className="text-[10px] font-bold text-[var(--sage)]">+{act.bonus}% • +6 XP</span>
          </Card>
        ))}
      </div>
    </div>
  );
}
