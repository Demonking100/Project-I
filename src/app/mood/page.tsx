"use client";

import React, { useState } from "react";
import { Card, Tabs } from "@/components/ui/primitives";
import { useNestStore } from "@/store/useNestStore";
import { Laugh, Smile } from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

const MONTH_DATA = [
  { day: "W1", score: 3.6, label: "Okay" },
  { day: "W2", score: 4.1, label: "Good" },
  { day: "W3", score: 4.5, label: "Amazing" },
  { day: "W4", score: 4.2, label: "Good" },
];

export default function MoodPage() {
  const moodLogs = useNestStore((s) => s.moodLogs);
  const [range, setRange] = useState<"week" | "month">("week");
  const data = range === "week" ? moodLogs : MONTH_DATA;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Mood Tracking</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Gentle awareness of how your days feel.
          </p>
        </div>
        <Tabs
          value={range}
          onChange={setRange}
          items={[
            { value: "week", label: "This Week" },
            { value: "month", label: "This Month" },
          ]}
        />
      </div>

      <Card className="p-6">
        <h2 className="font-display text-lg font-bold mb-4">Mood Trends</h2>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(138,135,148,0.15)" />
              <XAxis dataKey="day" stroke="#8A8794" fontSize={12} />
              <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} stroke="#8A8794" fontSize={12} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="score"
                stroke="#8B6CF0"
                strokeWidth={3}
                dot={{ r: 5, fill: "#8B6CF0" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[var(--gold-soft)] flex items-center justify-center">
            <Laugh className="w-6 h-6 text-[var(--gold)]" />
          </div>
          <div>
            <div className="text-xs font-bold text-[var(--text-muted)]">Top Emotion</div>
            <div className="font-display text-xl font-bold">Happy</div>
            <div className="text-xs text-[var(--text-muted)]">48% of the time</div>
          </div>
        </Card>

        <Card className="p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[var(--sage-soft)] flex items-center justify-center">
            <Smile className="w-6 h-6 text-[var(--sage)]" />
          </div>
          <div>
            <div className="text-xs font-bold text-[var(--text-muted)]">Average Mood</div>
            <div className="font-display text-xl font-bold">Good</div>
            <div className="text-xs text-[var(--text-muted)]">This week</div>
          </div>
        </Card>
      </div>
    </div>
  );
}
