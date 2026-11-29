"use client";

import React, { useState } from "react";
import { Card, ProgressBar, Button, Modal } from "@/components/ui/primitives";
import { Pando } from "@/components/pando/Pando";
import { useNestStore, AreaItem } from "@/store/useNestStore";
import { Plus, Minus, Trash2 } from "lucide-react";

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
  const { areas, equippedOutfit, incrementAreaDay, decrementAreaDay, addArea, deleteArea } =
    useNestStore();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [goalDays, setGoalDays] = useState(5);
  const [color, setColor] = useState<AreaItem["color"]>("sage");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addArea(title.trim(), goalDays, color);
    setTitle("");
    setOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Goals &amp; Areas</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Create custom weekly goals and log daily check-ins.
          </p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="w-4 h-4" /> New Area
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {areas.map((area) => (
          <Card
            key={area.id}
            className={`bg-gradient-to-br ${BG_MAP[area.color]} flex items-center justify-between gap-4 p-5`}
          >
            <div className="flex-1 space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold">{area.title}</h2>
                <button
                  type="button"
                  aria-label={`Delete ${area.title}`}
                  onClick={() => deleteArea(area.id)}
                  className="p-1 text-[var(--text-muted)] hover:text-[var(--primary)] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="text-xs font-semibold text-[var(--text-muted)]">
                Weekly Goal: {area.doneDays} / {area.goalDays} days
              </div>
              <ProgressBar value={area.doneDays} max={area.goalDays} color={BAR_MAP[area.color]} />
              <div className="flex items-center gap-2 pt-1">
                <Button
                  variant="soft"
                  onClick={() => decrementAreaDay(area.id)}
                  disabled={area.doneDays <= 0}
                  className="px-3 py-1 text-xs"
                  aria-label="Decrease day"
                >
                  <Minus className="w-3.5 h-3.5" />
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => incrementAreaDay(area.id)}
                  disabled={area.doneDays >= area.goalDays}
                  className="px-4 py-1 text-xs"
                >
                  <Plus className="w-3.5 h-3.5" /> Log Day (+8 XP)
                </Button>
              </div>
            </div>
            <Pando state={area.pandoPose} outfit={equippedOutfit} size={105} />
          </Card>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Create Goal Area">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1">Area Name</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Coding Practice, Reading, Fitness"
              className="w-full rounded-2xl bg-[var(--bg-soft)] border border-[var(--card-border)] px-4 py-2.5 text-sm outline-none"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Weekly Target (1-7 days)</label>
              <input
                type="number"
                min={1}
                max={7}
                value={goalDays}
                onChange={(e) => setGoalDays(Number(e.target.value))}
                className="w-full rounded-2xl bg-[var(--bg-soft)] border border-[var(--card-border)] px-4 py-2.5 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Theme Color</label>
              <select
                value={color}
                onChange={(e) => setColor(e.target.value as AreaItem["color"])}
                className="w-full rounded-2xl bg-[var(--bg-soft)] border border-[var(--card-border)] px-3 py-2.5 text-sm outline-none"
              >
                <option value="sage">Sage</option>
                <option value="sky">Sky</option>
                <option value="pink">Pink</option>
                <option value="purple">Purple</option>
              </select>
            </div>
          </div>
          <Button type="submit" className="w-full">
            Create Area
          </Button>
        </form>
      </Modal>
    </div>
  );
}
