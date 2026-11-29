"use client";

import React, { useState } from "react";
import { Card, Button } from "@/components/ui/primitives";
import { Pando } from "@/components/pando/Pando";
import { useNestStore, JournalEntry } from "@/store/useNestStore";
import { Mic, Image as ImageIcon, Tag, Plus, Laugh, Smile, Meh, Frown, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const MOODS: { label: JournalEntry["mood"]; icon: React.ReactNode }[] = [
  { label: "Amazing", icon: <Laugh className="w-6 h-6 text-[var(--gold)]" /> },
  { label: "Good", icon: <Smile className="w-6 h-6 text-[var(--sage)]" /> },
  { label: "Okay", icon: <Meh className="w-6 h-6 text-[var(--sky)]" /> },
  { label: "Meh", icon: <Frown className="w-6 h-6 text-[var(--purple)]" /> },
  { label: "Struggling", icon: <AlertCircle className="w-6 h-6 text-[var(--primary)]" /> },
];

const WEEK_STRIP = [
  { day: "Mon", date: 19 },
  { day: "Tue", date: 20 },
  { day: "Wed", date: 21 },
  { day: "Thu", date: 22 },
  { day: "Fri", date: 23 },
  { day: "Sat", date: 24 },
  { day: "Sun", date: 25 },
];

export default function JournalPage() {
  const { journalEntries, addJournalEntry, equippedOutfit } = useNestStore();
  const [selectedDay, setSelectedDay] = useState(25);
  const [mood, setMood] = useState<JournalEntry["mood"]>("Good");
  const [notes, setNotes] = useState("");
  const [gratitudeInput, setGratitudeInput] = useState("");

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notes.trim() && !gratitudeInput.trim()) return;
    addJournalEntry({
      date: `2026-11-${selectedDay}`,
      mood,
      gratitude: gratitudeInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      notes: notes.trim(),
      tags: ["reflection"],
    });
    setNotes("");
    setGratitudeInput("");
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Journal</h1>
          <p className="text-sm text-[var(--text-muted)]">
            A safe space for your thoughts.
          </p>
        </div>
        <Button variant="soft" onClick={() => document.getElementById("journal-notes")?.focus()}>
          <Plus className="w-4 h-4" /> New Entry
        </Button>
      </div>

      {/* Week Strip */}
      <Card className="p-4">
        <div className="grid grid-cols-7 gap-2 text-center">
          {WEEK_STRIP.map((d) => (
            <button
              key={d.date}
              type="button"
              onClick={() => setSelectedDay(d.date)}
              className={cn(
                "py-2 rounded-2xl transition-all cursor-pointer",
                selectedDay === d.date
                  ? "bg-[var(--primary)] text-white shadow-sm"
                  : "hover:bg-black/5 dark:hover:bg-white/5"
              )}
            >
              <div className="text-[11px] font-semibold opacity-80">{d.day}</div>
              <div className="font-display text-base font-bold">{d.date}</div>
            </button>
          ))}
        </div>
      </Card>

      {/* Gratitude Hero */}
      <Card className="bg-gradient-to-r from-[#FFE7EB] via-[#FFF6EC] to-[#E6F1DC] dark:from-[#33232A] dark:via-[#27242D] dark:to-[#222B24] flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-2 flex-1">
          <h2 className="font-display text-lg font-bold">Today, I&apos;m grateful for...</h2>
          <ul className="text-sm space-y-1 text-[var(--text)]/90 list-disc pl-5">
            <li>A productive study session</li>
            <li>Supportive friends</li>
            <li>A peaceful evening sunset</li>
          </ul>
          <input
            value={gratitudeInput}
            onChange={(e) => setGratitudeInput(e.target.value)}
            placeholder="Add yours (comma separated)..."
            className="mt-2 w-full rounded-xl bg-[var(--card)]/80 border border-[var(--card-border)] px-3 py-2 text-xs outline-none"
          />
        </div>
        <Pando state="explorer" outfit={equippedOutfit} size={130} />
      </Card>

      {/* Mood Picker & Free Text */}
      <Card>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <div className="text-sm font-bold mb-3">How are you feeling today?</div>
            <div className="grid grid-cols-5 gap-2">
              {MOODS.map((m) => (
                <button
                  key={m.label}
                  type="button"
                  onClick={() => setMood(m.label)}
                  className={cn(
                    "flex flex-col items-center gap-1 py-2.5 rounded-2xl border transition-all cursor-pointer",
                    mood === m.label
                      ? "bg-[var(--primary-soft)] border-[var(--primary)] scale-105"
                      : "border-[var(--card-border)] bg-[var(--bg-soft)]"
                  )}
                >
                  <span>{m.icon}</span>
                  <span className="text-[11px] font-bold">{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          <textarea
            id="journal-notes"
            rows={4}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Write your thoughts..."
            className="w-full rounded-2xl border border-[var(--card-border)] bg-[var(--bg-soft)] p-4 text-sm outline-none focus:ring-2 focus:ring-[var(--primary)]"
          />

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-[var(--text-muted)]">
              <button type="button" aria-label="Voice note" className="p-2 rounded-full hover:bg-black/5">
                <Mic className="w-4 h-4" />
              </button>
              <button type="button" aria-label="Attach image" className="p-2 rounded-full hover:bg-black/5">
                <ImageIcon className="w-4 h-4" />
              </button>
              <button type="button" aria-label="Add tag" className="p-2 rounded-full hover:bg-black/5">
                <Tag className="w-4 h-4" />
              </button>
            </div>
            <Button type="submit">Save Entry</Button>
          </div>
        </form>
      </Card>

      {/* Past Entries */}
      <div className="space-y-3">
        <h3 className="font-display text-base font-bold">Recent Entries</h3>
        {journalEntries.map((entry) => (
          <Card key={entry.id} className="p-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-[var(--text-muted)]">
              <span>{entry.date}</span>
              <span className="rounded-full bg-[var(--sage-soft)] text-[var(--sage)] px-2.5 py-0.5">
                {entry.mood}
              </span>
            </div>
            <p className="text-sm">{entry.notes}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
