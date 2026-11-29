"use client";

import React from "react";
import { Card, ProgressBar, Button } from "@/components/ui/primitives";
import { Pando } from "@/components/pando/Pando";
import { useNestStore } from "@/store/useNestStore";
import { Plus } from "lucide-react";

const BG_MAP = {
  pink: "from-[#FFEBF0] to-[#FFFBF5] dark:from-[#36242A] dark:to-[#27242D]",
  sky: "from-[#E6F4FD] to-[#FFFBF5] dark:from-[#212D38] dark:to-[#27242D]",
  sage: "from-[#EAF3E0] to-[#FFFBF5] dark:from-[#232E24] dark:to-[#27242D]",
  purple: "from-[#EFE9FE] to-[#FFFBF5] dark:from-[#2B253A] dark:to-[#27242D]",
};

const BAR_MAP = {
  pink: "#F27D97",
  sky: "#6BB7E6",
  sage: "#7FA65A",
  purple: "#8B6CF0",
};

export default function AreasPage() {
  const { areas, equippedOutfit, awardXp } = useNestStore();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">My Areas</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Nurture each pillar of your life gently.
          </p>
        </div>
        <Button variant="soft" onClick={() => awardXp(5, "Area Check-in")}>
          <Plus className="w-4 h-4" /> Check In (+5 XP)
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {areas.map((area) => (
          <Card
            key={area.id}
            className={`bg-gradient-to-br ${BG_MAP[area.color]} flex items-center justify-between gap-4 p-5`}
          >
            <div className="flex-1 space-y-2">
              <h2 className="font-display text-xl font-bold">{area.title}</h2>
              <div className="text-xs font-semibold text-[var(--text-muted)]">
                Weekly Goal
              </div>
              <div className="font-display text-lg font-bold">
                {area.doneDays} / {area.goalDays} days
              </div>
              <ProgressBar
                value={area.doneDays}
                max={area.goalDays}
                color={BAR_MAP[area.color]}
              />
            </div>
            <Pando state={area.pandoPose} outfit={equippedOutfit} size={110} />
          </Card>
        ))}
      </div>
    </div>
  );
}
