"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Card, Button, Chip, ProgressBar } from "@/components/ui/primitives";
import { Pando } from "@/components/pando/Pando";
import { useNestStore } from "@/store/useNestStore";
import { playChime } from "@/lib/sound";

type BreathMode = "Box (4-4-4-4)" | "Sleep (4-7-8)" | "Exam Calm (5-5)";

const PATTERNS: Record<BreathMode, { inhale: number; hold: number; exhale: number; rest: number; desc: string }> = {
  "Box (4-4-4-4)": { inhale: 4, hold: 4, exhale: 4, rest: 4, desc: "Used to reset focus fast" },
  "Sleep (4-7-8)": { inhale: 4, hold: 7, exhale: 8, rest: 0, desc: "Calms heart rate before sleep" },
  "Exam Calm (5-5)": { inhale: 5, hold: 0, exhale: 5, rest: 0, desc: "Instant nerves & anxiety relief" },
};

export default function BreathingPage() {
  const { awardXp, equippedOutfit, soundHaptics } = useNestStore();
  const [mode, setMode] = useState<BreathMode>("Box (4-4-4-4)");
  const [active, setActive] = useState(false);
  const [phase, setPhase] = useState<"Inhale" | "Hold" | "Exhale" | "Rest">("Inhale");
  const [count, setCount] = useState(4);
  const [round, setRound] = useState(1);
  const TOTAL_ROUNDS = 4;

  const pat = PATTERNS[mode];

  useEffect(() => {
    setActive(false);
    setPhase("Inhale");
    setCount(pat.inhale);
    setRound(1);
  }, [mode, pat.inhale]);

  useEffect(() => {
    if (!active) return;

    const id = setInterval(() => {
      setCount((c) => {
        if (c > 1) return c - 1;

        setPhase((p) => {
          if (soundHaptics) playChime("pop");
          if (p === "Inhale") {
            if (pat.hold > 0) {
              setCount(pat.hold);
              return "Hold";
            }
            setCount(pat.exhale);
            return "Exhale";
          }
          if (p === "Hold") {
            setCount(pat.exhale);
            return "Exhale";
          }
          if (p === "Exhale" && pat.rest > 0) {
            setCount(pat.rest);
            return "Rest";
          }
          setRound((r) => {
            if (r >= TOTAL_ROUNDS) {
              setActive(false);
              awardXp(10, "Mindful Breathing Session");
              return 1;
            }
            return r + 1;
          });
          setCount(pat.inhale);
          return "Inhale";
        });
        return 1;
      });
    }, 1000);

    return () => clearInterval(id);
  }, [active, pat, soundHaptics, awardXp]);

  const targetScale =
    !active ? 1 : phase === "Inhale" || phase === "Hold" ? 1.24 : 0.88;

  return (
    <div className="max-w-lg mx-auto space-y-6 text-center">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Guided Breathing</h1>
        <p className="text-sm text-[var(--text-muted)]">{pat.desc}</p>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {(Object.keys(PATTERNS) as BreathMode[]).map((m) => (
          <Chip key={m} active={mode === m} onClick={() => setMode(m)}>
            {m}
          </Chip>
        ))}
      </div>

      <Card className="p-7 bg-gradient-to-b from-[#EAF5FD] via-[#FFFBF5] to-[#F3ECFF] dark:from-[#202935] dark:via-[#27242D] dark:to-[#292338] flex flex-col items-center gap-5">
        <div className="w-full flex items-center justify-between text-xs font-bold text-[var(--text-muted)]">
          <span>Round {round} of {TOTAL_ROUNDS}</span>
          <span>+10 XP on finish</span>
        </div>
        <ProgressBar value={round} max={TOTAL_ROUNDS} color="var(--sky)" height="h-2" />

        <div className="relative flex items-center justify-center w-60 h-60 my-2">
          <motion.div
            animate={{ scale: targetScale }}
            transition={{ duration: 1.2, ease: "easeInOut" }}
            className="w-48 h-48 rounded-full bg-gradient-to-br from-[#9FD3F2] to-[#B9A4FF] opacity-35 absolute"
          />
          <motion.div
            animate={{ scale: targetScale }}
            transition={{ duration: 1.2, ease: "easeInOut" }}
            className="w-36 h-36 rounded-full bg-[var(--card)] shadow-md flex flex-col items-center justify-center z-10 border-4 border-[var(--sky)]"
          >
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--purple)]">
              {phase}
            </span>
            <span className="font-display text-4xl font-bold">{count}s</span>
          </motion.div>
        </div>

        <Pando state={active ? "breathing" : "idle"} outfit={equippedOutfit} size={95} />

        <div className="flex gap-3">
          <Button onClick={() => setActive((a) => !a)} className="px-7">
            {active ? "Pause" : "Start 4 Rounds"}
          </Button>
          {active && (
            <Button
              variant="soft"
              onClick={() => {
                setActive(false);
                awardXp(6, "Quick Calm Breath");
              }}
            >
              Finish Early
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
