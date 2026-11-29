"use client";

import React from "react";
import { Card, Button } from "@/components/ui/primitives";
import { useNestStore } from "@/store/useNestStore";
import { Zap, Gem } from "lucide-react";

export default function EnergyPage() {
  const { energy, maxEnergy, sprinkles, refillEnergy } = useNestStore();
  const pct = Math.round((energy / maxEnergy) * 100);

  return (
    <div className="max-w-md mx-auto space-y-6 text-center">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Energy & Refill</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Energy recharges over time. Refill now to boost your day!
        </p>
      </div>

      <Card className="p-8 flex flex-col items-center gap-6 bg-gradient-to-b from-[#FFF3D6] to-[#FFFBF5] dark:from-[#332B1D] dark:to-[#27242D]">
        <div className="relative w-48 h-48 rounded-full flex flex-col items-center justify-center bg-[var(--card)] shadow-md border-8 border-[var(--gold)]">
          <Zap className="w-10 h-10 text-[var(--gold)] fill-[var(--gold)] mb-1" />
          <div className="font-display text-3xl font-bold">
            {energy} / {maxEnergy}
          </div>
          <div className="text-xs font-bold text-[var(--text-muted)]">{pct}% Energy</div>
        </div>

        <Button
          onClick={() => refillEnergy(20)}
          disabled={sprinkles < 20 || energy >= maxEnergy}
          className="w-full"
        >
          Refill <Zap className="w-3.5 h-3.5 inline" /> 20 <Gem className="w-3.5 h-3.5 inline" />
        </Button>

        <div className="text-xs font-semibold text-[var(--text-muted)] flex items-center justify-center gap-1">
          <span>Full recharge in 4h 20m • You have {sprinkles}</span>
          <Gem className="w-3.5 h-3.5 text-[var(--purple)] inline" />
          <span>Sprinkles</span>
        </div>
      </Card>
    </div>
  );
}
