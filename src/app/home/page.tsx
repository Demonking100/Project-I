"use client";

import React from "react";
import Link from "next/link";
import { Card, ProgressBar, Button } from "@/components/ui/primitives";
import { Pando } from "@/components/pando/Pando";
import { SpeechBubble } from "@/components/pando/SpeechBubble";
import { useNestStore, PandoState } from "@/store/useNestStore";
import { Check, Flame, Zap, Sparkles, ArrowRight, Gem, Hand, BookOpen, Leaf, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

const ROOM_THEMES: Record<string, string> = {
  "bamboo-room": "from-[#F7EFE4] via-[#FFFBF5] to-[#E8F1DC] dark:from-[#2B2732] dark:via-[#27242D] dark:to-[#222B24]",
  "starlight-attic": "from-[#E8E2FF] via-[#FFFBF5] to-[#DCEEFF] dark:from-[#26203A] dark:via-[#27242D] dark:to-[#1F2736]",
  "cherry-garden": "from-[#FFE6EE] via-[#FFFBF5] to-[#FCECD7] dark:from-[#36222B] dark:via-[#27242D] dark:to-[#2E2620]",
  "midnight-loft": "from-[#D9E2EC] via-[#F4F6F9] to-[#E2E8F0] dark:from-[#1B222C] dark:via-[#22252E] dark:to-[#1E1F29]",
};

const QUICK_REACTIONS: { label: string; icon: React.ReactNode; state: PandoState; quips: string[] }[] = [
  {
    label: "High-Five",
    icon: <Hand className="w-3.5 h-3.5 text-[var(--primary)]" />,
    state: "celebrate",
    quips: ["Slap! +100% brainpower activated!", "Best study duo ever!"],
  },
  {
    label: "Study",
    icon: <BookOpen className="w-3.5 h-3.5 text-[var(--sage)]" />,
    state: "studying",
    quips: ["Shh... locking in! No reels allowed!", "One chapter at a time, we got this!"],
  },
  {
    label: "Snack",
    icon: <Leaf className="w-3.5 h-3.5 text-[var(--sage)]" />,
    state: "eating",
    quips: ["Brain fuel! Don't forget to drink water too.", "Nom nom... tastes like an A+!"],
  },
  {
    label: "Nap",
    icon: <Moon className="w-3.5 h-3.5 text-[var(--purple)]" />,
    state: "sleeping",
    quips: ["5-min power nap... wake me for Pomodoro! zZz", "Resting braincells = stronger memory!"],
  },
];

export default function HomePage() {
  const {
    userName,
    level,
    coins,
    sprinkles,
    energy,
    maxEnergy,
    streak,
    focusMinutesToday,
    focusLogs,
    tasks,
    toggleTask,
    refillEnergy,
    equippedOutfit,
    equippedRoom,
    pandoMood,
    pandoMessage,
    setPandoMood,
  } = useNestStore();

  const todayTasks = tasks.filter((t) => t.bucket === "today");
  const doneCount = todayTasks.filter((t) => t.completed).length;
  const hours = Math.floor(focusMinutesToday / 60);
  const mins = focusMinutesToday % 60;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2">
            Hey, {userName}! <Sun className="w-6 h-6 text-[var(--gold)]" />
          </h1>
          <p className="text-sm text-[var(--text-muted)]">
            Every small study sprint counts today.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            href="/energy"
            className="nest-card px-4 py-2 flex items-center gap-2 text-sm font-bold hover:-translate-y-0.5 transition-transform"
          >
            <Zap className="w-4 h-4 text-[var(--gold)] fill-[var(--gold)]" />
            <span>{coins.toLocaleString()}</span>
            <span className="text-xs text-[var(--text-muted)] font-normal">Coins</span>
          </Link>
          <Link
            href="/store"
            className="nest-card px-4 py-2 flex items-center gap-2 text-sm font-bold hover:-translate-y-0.5 transition-transform"
          >
            <Gem className="w-4 h-4 text-[var(--purple)]" />
            <span>{sprinkles}</span>
            <span className="text-xs text-[var(--text-muted)] font-normal">Sprinkles</span>
          </Link>
        </div>
      </div>

      {/* Main 2-column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Meet Pando Hero + Energy */}
        <div className="lg:col-span-7 space-y-4">
          <Card className={cn("relative overflow-hidden bg-gradient-to-br p-6", ROOM_THEMES[equippedRoom] ?? ROOM_THEMES["bamboo-room"])}>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="font-display text-xl font-bold flex items-center gap-1.5">
                  Meet Pando <Sparkles className="w-4 h-4 text-[var(--primary)]" />
                </h2>
                <p className="text-xs font-semibold text-[var(--text-muted)]">
                  Level {level} • Tap Pando or react below!
                </p>
              </div>
              <Link
                href="/companion"
                className="text-xs font-bold text-[var(--primary)] hover:underline"
              >
                Care for Pando →
              </Link>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4 py-2">
              <SpeechBubble text={pandoMessage} className="sm:mb-10" />
              <div className="mx-auto">
                <Pando state={pandoMood} outfit={equippedOutfit} size={185} />
              </div>
            </div>

            {/* Quick Funny Reaction Bar */}
            <div className="flex flex-wrap gap-2 mt-2">
              {QUICK_REACTIONS.map((r) => (
                <button
                  key={r.label}
                  type="button"
                  onClick={() => {
                    const msg = r.quips[Math.floor(Math.random() * r.quips.length)];
                    setPandoMood(r.state, msg);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--card)]/85 border border-[var(--card-border)] px-3 py-1 text-xs font-bold hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                >
                  {r.icon} {r.label}
                </button>
              ))}
            </div>
          </Card>

          {/* Energy Bar */}
          <Card className="p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-1 min-w-[200px]">
              <div className="w-10 h-10 rounded-2xl bg-[var(--gold-soft)] flex items-center justify-center">
                <Zap className="w-5 h-5 text-[var(--gold)] fill-[var(--gold)]" />
              </div>
              <div className="flex-1">
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <span>Energy</span>
                  <span>
                    {energy} / {maxEnergy}
                  </span>
                </div>
                <ProgressBar value={energy} max={maxEnergy} color="var(--gold)" />
              </div>
            </div>
            <Button
              variant="soft"
              onClick={() => refillEnergy(15)}
              disabled={sprinkles < 15 || energy >= maxEnergy}
              className="text-xs px-4 py-2"
            >
              Refill (15 <Gem className="w-3.5 h-3.5 text-[var(--purple)] inline" />)
            </Button>
          </Card>
        </div>

        {/* Right: Today's Plan */}
        <Card className="lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h2 className="font-display text-lg font-bold">Today&apos;s Plan</h2>
              <span className="text-xs font-bold text-[var(--text-muted)]">
                {doneCount} / {todayTasks.length} tasks done
              </span>
            </div>

            <div className="mt-3 space-y-2.5">
              {todayTasks.map((task) => (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => toggleTask(task.id)}
                  className={cn(
                    "w-full flex items-center justify-between gap-3 p-3 rounded-2xl border text-left transition-all active:scale-[0.99] cursor-pointer",
                    task.completed
                      ? "bg-[var(--sage-soft)]/50 border-transparent"
                      : "bg-[var(--bg-soft)] border-[var(--card-border)] hover:border-[var(--primary)]/40"
                  )}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={cn(
                        "w-5 h-5 rounded-lg flex items-center justify-center shrink-0 transition-colors",
                        task.completed
                          ? "bg-[var(--sage)] text-white"
                          : "border-2 border-[var(--text-muted)]/30 bg-[var(--card)]"
                      )}
                    >
                      {task.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </span>
                    <div className="min-w-0">
                      <div
                        className={cn(
                          "text-sm font-bold truncate",
                          task.completed && "line-through text-[var(--text-muted)]"
                        )}
                      >
                        {task.title}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)]">
                        {task.subtitle}
                      </div>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--primary)] shrink-0">
                    <Flame className="w-3.5 h-3.5" /> {task.xp}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <Link
            href="/tasks"
            className="mt-4 inline-flex items-center justify-end gap-1 text-xs font-bold text-[var(--primary)] hover:underline"
          >
            View all tasks <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </Card>
      </div>

      {/* Bottom Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-4">
        <Card className="p-4">
          <div className="text-xs font-semibold text-[var(--text-muted)] flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-[var(--primary)]" /> Day streak
          </div>
          <div className="font-display text-2xl font-bold mt-1">{streak} days</div>
          <div className="text-[11px] text-[var(--sage)] font-semibold mt-0.5">
            {streak > 0 ? "Keep going! →" : "Start today!"}
          </div>
        </Card>

        <Card className="p-4">
          <div className="text-xs font-semibold text-[var(--text-muted)]">Tasks done</div>
          <div className="font-display text-2xl font-bold mt-1">
            {doneCount} / {todayTasks.length}
          </div>
          <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
            {doneCount === todayTasks.length && todayTasks.length > 0 ? "All clear!" : "You got this!"}
          </div>
        </Card>

        <Card className="p-4">
          <div className="text-xs font-semibold text-[var(--text-muted)]">Focus time</div>
          <div className="font-display text-2xl font-bold mt-1">
            {hours}h {mins}m
          </div>
          <Link href="/focus" className="text-[11px] text-[var(--primary)] font-semibold mt-0.5 inline-block">
            Start timer →
          </Link>
        </Card>

        <Card className="p-4">
          <div className="text-xs font-semibold text-[var(--text-muted)] mb-2">This week</div>
          <div className="flex items-center justify-between gap-1">
            {focusLogs.map((d, i) => (
              <div key={i} className="flex flex-col items-center gap-1">
                <span className="text-[10px] font-bold text-[var(--text-muted)]">{d.day[0]}</span>
                <span
                  className={cn(
                    "w-4 h-4 rounded-md",
                    d.minutes > 0 ? "bg-[var(--sage)]" : "bg-[var(--sage-soft)]"
                  )}
                  title={`${d.day}: ${d.minutes} min`}
                />
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-4 col-span-2 sm:col-span-4 lg:col-span-1 bg-[var(--purple-soft)] flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-[var(--purple)] flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> Study Tools
            </div>
            <Link href="/teacher" className="font-display text-base font-bold mt-0.5 block hover:underline">
              AI Teacher →
            </Link>
            <Link href="/library" className="text-[11px] text-[var(--text-muted)] hover:underline">
              Book Finder →
            </Link>
          </div>
          <Pando state="studying" outfit={equippedOutfit} size={62} />
        </Card>
      </div>
    </div>
  );
}
