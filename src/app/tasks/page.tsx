"use client";

import React, { useState } from "react";
import { Card, Tabs, Button, Modal } from "@/components/ui/primitives";
import { useNestStore, TaskCategory } from "@/store/useNestStore";
import { Check, Plus, BookOpen, Heart, Sparkles, Flame } from "lucide-react";
import { cn } from "@/lib/utils";

const CATEGORIES: TaskCategory[] = ["Focus", "Wellness", "Personal"];

const CAT_ICON: Record<TaskCategory, React.ReactNode> = {
  Focus: <BookOpen className="w-4 h-4 text-[var(--primary)]" />,
  Wellness: <Heart className="w-4 h-4 text-[var(--sage)]" />,
  Personal: <Sparkles className="w-4 h-4 text-[var(--purple)]" />,
};

export default function TasksPage() {
  const { tasks, toggleTask, addTask } = useNestStore();
  const [tab, setTab] = useState<"today" | "upcoming" | "completed">("today");
  const [openModal, setOpenModal] = useState(false);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("15 min");
  const [category, setCategory] = useState<TaskCategory>("Focus");
  const [xp, setXp] = useState(10);

  const filtered = tasks.filter((t) => {
    if (tab === "completed") return t.completed;
    return t.bucket === tab;
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTask({
      title: title.trim(),
      subtitle: subtitle.trim() || "15 min",
      category,
      xp: Number(xp) || 10,
      bucket: tab === "upcoming" ? "upcoming" : "today",
    });
    setTitle("");
    setOpenModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Tasks & Goals</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Complete tasks to earn XP and keep Pando thriving.
          </p>
        </div>
        <Button onClick={() => setOpenModal(true)}>
          <Plus className="w-4 h-4" /> Add Task
        </Button>
      </div>

      <Tabs
        value={tab}
        onChange={setTab}
        items={[
          { value: "today", label: "Today" },
          { value: "upcoming", label: "Upcoming" },
          { value: "completed", label: "Completed" },
        ]}
      />

      <div className="space-y-5">
        {CATEGORIES.map((cat) => {
          const items = filtered.filter((t) => t.category === cat);
          if (items.length === 0) return null;
          return (
            <div key={cat} className="space-y-2.5">
              <h2 className="font-display text-base font-bold flex items-center gap-2 px-1">
                {CAT_ICON[cat]} {cat}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {items.map((task) => (
                  <Card
                    key={task.id}
                    onClick={() => toggleTask(task.id)}
                    className={cn(
                      "p-4 flex items-center justify-between gap-3",
                      task.completed && "opacity-75"
                    )}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={cn(
                          "w-6 h-6 rounded-xl flex items-center justify-center shrink-0",
                          task.completed
                            ? "bg-[var(--sage)] text-white"
                            : "border-2 border-[var(--text-muted)]/30"
                        )}
                      >
                        {task.completed && <Check className="w-4 h-4 stroke-[3]" />}
                      </span>
                      <div className="min-w-0">
                        <div
                          className={cn(
                            "font-bold text-sm truncate",
                            task.completed && "line-through text-[var(--text-muted)]"
                          )}
                        >
                          {task.title}
                        </div>
                        <div className="text-xs text-[var(--text-muted)]">{task.subtitle}</div>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] px-3 py-1 text-xs font-bold shrink-0">
                      <Flame className="w-3.5 h-3.5" /> {task.xp} XP
                    </span>
                  </Card>
                ))}
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <Card className="text-center py-10 text-sm text-[var(--text-muted)]">
            No tasks in this view yet. Add one to get started!
          </Card>
        )}
      </div>

      <Modal open={openModal} onClose={() => setOpenModal(false)} title="Add a New Task">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1">Task Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Read 1 chapter of Clean Code"
              className="w-full rounded-2xl border border-[var(--card-border)] bg-[var(--bg-soft)] px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[var(--primary)]"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Duration / Note</label>
              <input
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full rounded-2xl border border-[var(--card-border)] bg-[var(--bg-soft)] px-4 py-2.5 text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">XP Reward</label>
              <input
                type="number"
                min={1}
                max={50}
                value={xp}
                onChange={(e) => setXp(Number(e.target.value))}
                className="w-full rounded-2xl border border-[var(--card-border)] bg-[var(--bg-soft)] px-4 py-2.5 text-sm outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Category</label>
            <div className="flex gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={cn(
                    "flex-1 py-2 rounded-2xl text-xs font-bold border cursor-pointer",
                    category === c
                      ? "bg-[var(--primary-soft)] border-[var(--primary)] text-[var(--primary)]"
                      : "border-[var(--card-border)] text-[var(--text-muted)]"
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
          <Button type="submit" className="w-full">
            Create Task
          </Button>
        </form>
      </Modal>
    </div>
  );
}
