"use client";

import React from "react";
import { Card, ProgressBar } from "@/components/ui/primitives";
import { Pando } from "@/components/pando/Pando";
import { useNestStore } from "@/store/useNestStore";
import { xpForLevel } from "@/lib/utils";
import { Lock, CheckCircle2 } from "lucide-react";

const STAGES = [
  { name: "Cozy Egg", minLvl: 1, perk: "Starts your Nest journey", state: "sleeping" as const },
  { name: "Baby Pando", minLvl: 2, perk: "Unlocks Companion Play & Care", state: "happy" as const },
  { name: "Study Cub", minLvl: 5, perk: "Unlocks Scholar Set in Store", state: "studying" as const },
  { name: "Bamboo Explorer", minLvl: 10, perk: "Unlocks Explorer Hat & Master badge", state: "explorer" as const },
];

export default function PetPage() {
  const { level, xp, equippedOutfit } = useNestStore();
  const maxXp = xpForLevel(level);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="text-center">
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Growth & Evolution</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Complete tasks, focus sprints, and study sessions to evolve Pando!
        </p>
      </div>

      <Card className="p-6 space-y-5 bg-gradient-to-b from-[#EAF5E1] to-[#FFFBF5] dark:from-[#232D24] dark:to-[#27242D] text-center">
        <div className="inline-block rounded-full bg-[var(--card)] px-4 py-1 text-xs font-bold text-[var(--sage)]">
          Current Stage: Level {level}
        </div>
        <div className="flex justify-center">
          <Pando
            state={level >= 10 ? "explorer" : level >= 5 ? "studying" : "happy"}
            outfit={equippedOutfit}
            size={165}
          />
        </div>
        <div className="max-w-md mx-auto space-y-1.5">
          <div className="flex justify-between text-xs font-bold">
            <span>XP to Level {level + 1}</span>
            <span>{xp} / {maxXp} XP</span>
          </div>
          <ProgressBar value={xp} max={maxXp} color="var(--purple)" height="h-3" />
        </div>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {STAGES.map((st) => {
          const unlocked = level >= st.minLvl;
          return (
            <Card
              key={st.name}
              className={`p-4 flex items-center gap-4 ${!unlocked ? "opacity-70" : ""}`}
            >
              <Pando state={st.state} outfit={equippedOutfit} size={80} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-bold text-base">{st.name}</h2>
                  {unlocked ? (
                    <CheckCircle2 className="w-4 h-4 text-[var(--sage)]" />
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--text-muted)]">
                      <Lock className="w-3 h-3" /> Lvl {st.minLvl}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[var(--text-muted)] mt-1">{st.perk}</p>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
