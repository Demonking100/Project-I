"use client";

import React, { useState } from "react";
import { Card, Tabs, ProgressBar } from "@/components/ui/primitives";
import { Pando } from "@/components/pando/Pando";
import { useNestStore } from "@/store/useNestStore";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

const COLOR_MAP = {
  purple: "var(--purple)",
  coral: "var(--primary)",
  sky: "var(--sky)",
};

export default function JourneysPage() {
  const { journeys, toggleJourneyStep, equippedOutfit } = useNestStore();
  const [tab, setTab] = useState<"all" | "active" | "completed">("all");
  const [expandedId, setExpandedId] = useState<string | null>(journeys[0]?.id ?? null);

  const list = journeys.filter((j) => {
    const done = j.steps.filter((s) => s.done).length;
    const isCompleted = done === j.steps.length;
    if (tab === "completed") return isCompleted;
    if (tab === "active") return !isCompleted;
    return true;
  });

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Journeys</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Step-by-step guided study & wellness programs. Check off each day!
        </p>
      </div>

      <Tabs
        value={tab}
        onChange={setTab}
        items={[
          { value: "all", label: "All" },
          { value: "active", label: "Active" },
          { value: "completed", label: "Completed" },
        ]}
      />

      <div className="space-y-4">
        {list.map((j) => {
          const doneCount = j.steps.filter((s) => s.done).length;
          const pct = Math.round((doneCount / j.steps.length) * 100);
          const open = expandedId === j.id;

          return (
            <Card key={j.id} className="p-5 space-y-4">
              <div
                onClick={() => setExpandedId(open ? null : j.id)}
                className="flex items-center justify-between gap-4 cursor-pointer"
              >
                <div className="flex-1 space-y-1.5">
                  <div className="text-xs font-bold text-[var(--text-muted)]">
                    {doneCount} / {j.steps.length} days completed
                  </div>
                  <h2 className="font-display text-xl font-bold">{j.title}</h2>
                  <p className="text-xs text-[var(--text-muted)]">{j.description}</p>
                  <div className="flex items-center gap-3 pt-1">
                    <ProgressBar value={pct} max={100} color={COLOR_MAP[j.color]} className="flex-1" />
                    <span className="text-xs font-bold">{pct}%</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Pando state={j.pandoPose} outfit={equippedOutfit} size={88} />
                  {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </div>
              </div>

              {open && (
                <div className="pt-3 border-t border-[var(--card-border)] space-y-2">
                  {j.steps.map((step) => (
                    <button
                      key={step.day}
                      type="button"
                      onClick={() => toggleJourneyStep(j.id, step.day)}
                      className={cn(
                        "w-full flex items-center justify-between gap-3 p-3 rounded-2xl border text-left transition-all cursor-pointer",
                        step.done
                          ? "bg-[var(--sage-soft)]/50 border-transparent"
                          : "bg-[var(--bg-soft)] border-[var(--card-border)] hover:border-[var(--primary)]/40"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={cn(
                            "w-5 h-5 rounded-lg flex items-center justify-center shrink-0",
                            step.done ? "bg-[var(--sage)] text-white" : "border-2 border-[var(--text-muted)]/30"
                          )}
                        >
                          {step.done && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </span>
                        <div>
                          <div className={cn("text-xs font-bold", step.done && "line-through text-[var(--text-muted)]")}>
                            Day {step.day}: {step.title}
                          </div>
                          <div className="text-[11px] text-[var(--text-muted)]">{step.prompt}</div>
                        </div>
                      </div>
                      <span className="text-[11px] font-bold text-[var(--primary)]">+10 XP</span>
                    </button>
                  ))}
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
