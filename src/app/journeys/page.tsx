"use client";

import React, { useState } from "react";
import { Card, Tabs, ProgressBar, Button, Modal } from "@/components/ui/primitives";
import { Pando } from "@/components/pando/Pando";
import { useNestStore } from "@/store/useNestStore";
import { Check, ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

const COLOR_MAP = {
  purple: "var(--purple)",
  coral: "var(--primary)",
  sky: "var(--sky)",
};

export default function JourneysPage() {
  const { journeys, toggleJourneyStep, addJourney, addJourneyStep, deleteJourney, equippedOutfit } =
    useNestStore();
  const [tab, setTab] = useState<"all" | "active" | "completed">("all");
  const [expandedId, setExpandedId] = useState<string | null>(journeys[0]?.id ?? null);
  const [newOpen, setNewOpen] = useState(false);
  const [jTitle, setJTitle] = useState("");
  const [jDesc, setJDesc] = useState("");
  const [jStepsText, setJStepsText] = useState("Set target\n25m practice\nReview notes");
  const [stepDraft, setStepDraft] = useState("");

  const list = journeys.filter((j) => {
    const done = j.steps.filter((s) => s.done).length;
    const isCompleted = j.steps.length > 0 && done === j.steps.length;
    if (tab === "completed") return isCompleted;
    if (tab === "active") return !isCompleted;
    return true;
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jTitle.trim()) return;
    const parsedSteps = jStepsText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => ({ title: s, prompt: "Daily milestone" }));
    if (parsedSteps.length === 0) return;
    addJourney(jTitle.trim(), jDesc.trim() || "Custom study roadmap", parsedSteps);
    setJTitle("");
    setJDesc("");
    setNewOpen(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Journeys</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Create or follow multi-day study roadmaps and check off each milestone.
          </p>
        </div>
        <Button onClick={() => setNewOpen(true)}>
          <Plus className="w-4 h-4" /> New Journey
        </Button>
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
          const pct = j.steps.length > 0 ? Math.round((doneCount / j.steps.length) * 100) : 0;
          const open = expandedId === j.id;

          return (
            <Card key={j.id} className="p-5 space-y-4">
              <div
                onClick={() => setExpandedId(open ? null : j.id)}
                className="flex items-center justify-between gap-4 cursor-pointer"
              >
                <div className="flex-1 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[var(--text-muted)]">
                      {doneCount} / {j.steps.length} days completed
                    </span>
                    <button
                      type="button"
                      aria-label={`Delete ${j.title}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteJourney(j.id);
                      }}
                      className="p-1 text-[var(--text-muted)] hover:text-[var(--primary)] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <h2 className="font-display text-xl font-bold">{j.title}</h2>
                  <p className="text-xs text-[var(--text-muted)]">{j.description}</p>
                  <div className="flex items-center gap-3 pt-1">
                    <ProgressBar value={pct} max={100} color={COLOR_MAP[j.color]} className="flex-1" />
                    <span className="text-xs font-bold">{pct}%</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Pando state={j.pandoPose} outfit={equippedOutfit} size={84} />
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

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!stepDraft.trim()) return;
                      addJourneyStep(j.id, stepDraft.trim(), "Custom step");
                      setStepDraft("");
                    }}
                    className="flex gap-2 pt-2"
                  >
                    <input
                      value={stepDraft}
                      onChange={(e) => setStepDraft(e.target.value)}
                      placeholder="Add another step to this journey..."
                      className="flex-1 rounded-full bg-[var(--bg-soft)] border border-[var(--card-border)] px-4 py-1.5 text-xs outline-none"
                    />
                    <Button type="submit" variant="soft" className="text-xs px-3 py-1.5">
                      Add Step
                    </Button>
                  </form>
                </div>
              )}
            </Card>
          );
        })}
      </div>

      <Modal open={newOpen} onClose={() => setNewOpen(false)} title="Create Custom Journey">
        <form onSubmit={handleCreate} className="space-y-3">
          <input
            value={jTitle}
            onChange={(e) => setJTitle(e.target.value)}
            placeholder="Journey Title (e.g. 5-Day OS Revision)"
            className="w-full rounded-2xl bg-[var(--bg-soft)] border border-[var(--card-border)] px-4 py-2.5 text-sm outline-none"
            required
          />
          <input
            value={jDesc}
            onChange={(e) => setJDesc(e.target.value)}
            placeholder="Short description"
            className="w-full rounded-2xl bg-[var(--bg-soft)] border border-[var(--card-border)] px-4 py-2.5 text-sm outline-none"
          />
          <div>
            <label className="block text-xs font-bold mb-1">Steps (one per line)</label>
            <textarea
              rows={4}
              value={jStepsText}
              onChange={(e) => setJStepsText(e.target.value)}
              className="w-full rounded-2xl bg-[var(--bg-soft)] border border-[var(--card-border)] p-3 text-sm outline-none"
              required
            />
          </div>
          <Button type="submit" className="w-full">
            Create Journey
          </Button>
        </form>
      </Modal>
    </div>
  );
}
