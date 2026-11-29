"use client";

import React, { useState } from "react";
import { Card, Button, Modal } from "@/components/ui/primitives";
import { Pando } from "@/components/pando/Pando";
import { useNestStore } from "@/store/useNestStore";
import { Compass, Sparkles, Zap, Gem, MapPin } from "lucide-react";

interface Expedition {
  id: string;
  name: string;
  cost: number;
  rewardXp: number;
  rewardCoins: number;
  rewardSprinkles: number;
  prompt: string;
  choices: { label: string; outcome: string; bonusCoins: number }[];
}

const EXPEDITIONS: Expedition[] = [
  {
    id: "bamboo-lib",
    name: "Whispering Bamboo Library",
    cost: 15,
    rewardXp: 18,
    rewardCoins: 45,
    rewardSprinkles: 10,
    prompt: "Pando finds an ancient scroll sealed with a study riddle: 'What grows stronger every time you test it instead of just reading it?'",
    choices: [
      { label: "Active Recall!", outcome: "Correct! The scroll glows and drops extra coins!", bonusCoins: 25 },
      { label: "Re-reading 10 times", outcome: "Pando giggles—active recall is faster, but you still found treasure!", bonusCoins: 5 },
    ],
  },
  {
    id: "algo-peak",
    name: "Peak of Algorithms",
    cost: 20,
    rewardXp: 25,
    rewardCoins: 65,
    rewardSprinkles: 15,
    prompt: "A friendly mountain owl asks: 'Before coding a hard problem, what should you always do first?'",
    choices: [
      { label: "Trace a small example by hand", outcome: "Bullseye! The owl gifts you a Golden Bamboo badge!", bonusCoins: 30 },
      { label: "Guess and submit immediately", outcome: "Oops, WA on test case 2! Still a great climb!", bonusCoins: 5 },
    ],
  },
  {
    id: "calm-meadow",
    name: "Sunlit Calm Meadow",
    cost: 10,
    rewardXp: 14,
    rewardCoins: 30,
    rewardSprinkles: 12,
    prompt: "Pando spots a sleepy tortoise by a warm waterfall. How should you spend 2 minutes?",
    choices: [
      { label: "Take 3 deep breaths & stretch", outcome: "Pure peace! You feel refreshed and energized.", bonusCoins: 15 },
      { label: "Check social media notifications", outcome: "A butterfly bonks your nose—stay mindful!", bonusCoins: 0 },
    ],
  },
];

export default function AdventuresPage() {
  const { energy, spendEnergy, completeAdventure, equippedOutfit } = useNestStore();
  const [activeExp, setActiveExp] = useState<Expedition | null>(null);
  const [resultText, setResultText] = useState<string | null>(null);
  const [memories, setMemories] = useState<string[]>([]);

  const startExpedition = (exp: Expedition) => {
    if (!spendEnergy(exp.cost)) return;
    setResultText(null);
    setActiveExp(exp);
  };

  const pickChoice = (choice: { label: string; outcome: string; bonusCoins: number }) => {
    if (!activeExp) return;
    const totalCoins = activeExp.rewardCoins + choice.bonusCoins;
    setResultText(`${choice.outcome} (+${totalCoins} Coins, +${activeExp.rewardSprinkles} Sprinkles, +${activeExp.rewardXp} XP)`);
    setMemories((m) => [`${activeExp.name}: ${choice.label}`, ...m]);
    completeAdventure(activeExp.rewardXp, totalCoins, activeExp.rewardSprinkles, activeExp.name);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Adventures</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Send Pando on interactive quests to earn Coins, Sprinkles & Memories!
          </p>
        </div>
        <span className="nest-card px-4 py-2 text-sm font-bold flex items-center gap-1.5">
          <Zap className="w-4 h-4 text-[var(--gold)] fill-[var(--gold)]" /> {energy} Energy
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {EXPEDITIONS.map((exp) => (
          <Card key={exp.id} className="p-5 flex flex-col justify-between gap-4 bg-gradient-to-b from-[#EAF5E1] to-[#FFFBF5] dark:from-[#232D24] dark:to-[#27242D]">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1 rounded-full bg-[var(--card)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--sage)]">
                <Compass className="w-3 h-3" /> <Zap className="w-3 h-3 text-[var(--gold)] fill-[var(--gold)]" /> {exp.cost} Energy
              </div>
              <h2 className="font-display text-lg font-bold">{exp.name}</h2>
              <p className="text-xs text-[var(--text-muted)] flex flex-wrap items-center gap-1">
                <span>Rewards: +{exp.rewardXp} XP • +{exp.rewardCoins} Coins • +{exp.rewardSprinkles}</span>
                <Gem className="w-3 h-3 text-[var(--purple)] inline" />
              </p>
            </div>
            <Button
              onClick={() => startExpedition(exp)}
              disabled={energy < exp.cost}
              className="w-full text-xs"
            >
              {energy < exp.cost ? "Low Energy" : "Explore"}
            </Button>
          </Card>
        ))}
      </div>

      <div className="space-y-2.5">
        <h2 className="font-display text-base font-bold flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-[var(--gold)]" /> Your Adventure Postcards
        </h2>
        {memories.length === 0 ? (
          <Card className="p-6 text-center text-sm text-[var(--text-muted)]">
            No postcards yet — pick an expedition above to start exploring!
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {memories.map((mem, i) => (
              <Card key={i} className="p-4 text-sm font-semibold flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[var(--sage)] shrink-0" />
                <span>{mem}</span>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={Boolean(activeExp)}
        onClose={() => setActiveExp(null)}
        title={activeExp?.name}
      >
        <div className="flex flex-col items-center text-center gap-4">
          <Pando state={resultText ? "celebrate" : "explorer"} outfit={equippedOutfit} size={130} />
          <p className="text-sm leading-relaxed">{resultText ?? activeExp?.prompt}</p>
          {!resultText ? (
            <div className="w-full space-y-2">
              {activeExp?.choices.map((c) => (
                <Button key={c.label} variant="soft" onClick={() => pickChoice(c)} className="w-full text-xs">
                  {c.label}
                </Button>
              ))}
            </div>
          ) : (
            <Button onClick={() => setActiveExp(null)} className="w-full">
              Awesome!
            </Button>
          )}
        </div>
      </Modal>
    </div>
  );
}
