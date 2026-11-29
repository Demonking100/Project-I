"use client";

import React from "react";
import { Card, StatTile } from "@/components/ui/primitives";
import { useNestStore } from "@/store/useNestStore";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

export default function StatsPage() {
  const { streak, tasks, focusLogs, focusMinutesToday, adventuresCompleted, sessionsDone } =
    useNestStore();
  const done = tasks.filter((t) => t.completed).length;
  const totalWeekMins = focusLogs.reduce((acc, d) => acc + d.minutes, 0);
  const hours = Math.floor(totalWeekMins / 60);
  const mins = totalWeekMins % 60;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Stats & Analytics</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Live stats from your real focus sessions, tasks, and adventures.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatTile label="Weekly Focus" value={`${hours}h ${mins}m`} sub={`${focusMinutesToday}m today`} />
        <StatTile label="Tasks Done" value={done} sub={`${tasks.length} total tasks`} />
        <StatTile label="Focus Sprints" value={sessionsDone} sub={`${adventuresCompleted} adventures`} />
        <StatTile label="Current Streak" value={`${streak} days`} sub={streak > 0 ? "Keep going!" : "Start today!"} />
      </div>

      <Card className="p-6">
        <h2 className="font-display text-lg font-bold mb-4">Focus Time This Week (Minutes)</h2>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={focusLogs}>
              <XAxis dataKey="day" stroke="#8A8794" fontSize={12} />
              <YAxis stroke="#8A8794" fontSize={12} />
              <Tooltip />
              <Bar dataKey="minutes" fill="#7FA65A" radius={[10, 10, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card className="p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-base font-bold">Weekly Activity Heatmap</h3>
          <p className="text-xs text-[var(--text-muted)]">Darker green = more minutes focused</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-[var(--text-muted)]">Less</span>
          {focusLogs.map((d) => {
            const bg =
              d.minutes === 0
                ? "rgba(127,166,90,0.14)"
                : d.minutes < 25
                  ? "rgba(127,166,90,0.4)"
                  : d.minutes < 60
                    ? "rgba(127,166,90,0.72)"
                    : "#7FA65A";
            return (
              <div key={d.day} className="flex flex-col items-center gap-1">
                <span
                  className="w-6 h-6 rounded-md"
                  style={{ backgroundColor: bg }}
                  title={`${d.day}: ${d.minutes}m`}
                />
                <span className="text-[10px] text-[var(--text-muted)]">{d.day[0]}</span>
              </div>
            );
          })}
          <span className="text-[11px] text-[var(--text-muted)]">More</span>
        </div>
      </Card>
    </div>
  );
}
