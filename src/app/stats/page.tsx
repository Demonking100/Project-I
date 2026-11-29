"use client";

import React from "react";
import { Card, StatTile, ProgressBar } from "@/components/ui/primitives";
import { useNestStore } from "@/store/useNestStore";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
} from "recharts";
import { AlertCircle, TrendingUp } from "lucide-react";

export default function StatsPage() {
  const {
    streak,
    tasks,
    focusLogs,
    focusMinutesToday,
    adventuresCompleted,
    sessionsDone,
    areas,
    moodLogs,
  } = useNestStore();

  const done = tasks.filter((t) => t.completed).length;
  const totalWeekMins = focusLogs.reduce((acc, d) => acc + d.minutes, 0);
  const hours = Math.floor(totalWeekMins / 60);
  const mins = totalWeekMins % 60;

  const areaChartData = areas.map((a) => ({
    area: a.title,
    pct: Math.round((a.doneDays / a.goalDays) * 100),
    done: a.doneDays,
    goal: a.goalDays,
  }));

  const categories = (["Focus", "Wellness", "Personal"] as const).map((cat) => {
    const all = tasks.filter((t) => t.category === cat);
    const comp = all.filter((t) => t.completed).length;
    return {
      cat,
      done: comp,
      total: all.length,
      pct: all.length > 0 ? Math.round((comp / all.length) * 100) : 0,
    };
  });

  // Compute where the student is lacking
  const weakestArea = [...areaChartData].sort((a, b) => a.pct - b.pct)[0];
  const weakestCat = [...categories].sort((a, b) => a.pct - b.pct)[0];
  const avgMood = (
    moodLogs.reduce((acc, m) => acc + m.score, 0) / Math.max(1, moodLogs.length)
  ).toFixed(1);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Stats &amp; Analytics</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Track where you shine and where your routine needs attention.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatTile label="Weekly Focus" value={`${hours}h ${mins}m`} sub={`${focusMinutesToday}m today`} />
        <StatTile label="Tasks Done" value={`${done}/${tasks.length}`} sub="Completion rate" />
        <StatTile label="Focus Sprints" value={sessionsDone} sub={`${adventuresCompleted} adventures`} />
        <StatTile label="Avg Mood & Streak" value={`${avgMood}/5`} sub={`${streak} day streak`} />
      </div>

      {/* Actionable Lacking Insights */}
      <Card className="p-5 bg-[var(--primary-soft)]/50 border border-[var(--primary)]/20 space-y-2">
        <div className="flex items-center gap-2 font-display font-bold text-base text-[var(--primary)]">
          <AlertCircle className="w-5 h-5" /> Where You&apos;re Lacking Right Now
        </div>
        <ul className="text-xs space-y-1.5 text-[var(--text)]/90 list-disc pl-5">
          {totalWeekMins < 60 && (
            <li>
              <strong>Deep Focus Volume:</strong> You have logged {totalWeekMins} min this week. Aim for at least one 25-min Pomodoro sprint today.
            </li>
          )}
          {weakestArea && weakestArea.pct < 60 && (
            <li>
              <strong>{weakestArea.area} Area ({weakestArea.pct}%):</strong> Only {weakestArea.done}/{weakestArea.goal} weekly days logged. Log a check-in on the Goals / Areas page.
            </li>
          )}
          {weakestCat && weakestCat.total > 0 && weakestCat.pct < 70 && (
            <li>
              <strong>{weakestCat.cat} Tasks ({weakestCat.pct}%):</strong> {weakestCat.total - weakestCat.done} task(s) still pending in {weakestCat.cat}.
            </li>
          )}
          {totalWeekMins >= 60 && (!weakestArea || weakestArea.pct >= 60) && (
            <li>
              <strong>Balanced Progress:</strong> Your study and wellness habits are tracking steadily!
            </li>
          )}
        </ul>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card className="p-6">
          <h2 className="font-display text-lg font-bold mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[var(--sage)]" /> Focus Time This Week (Minutes)
          </h2>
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

        <Card className="p-6">
          <h2 className="font-display text-lg font-bold mb-4">Goal Area Balance (%)</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={areaChartData}>
                <PolarGrid stroke="rgba(138,135,148,0.25)" />
                <PolarAngleAxis dataKey="area" stroke="#8A8794" fontSize={11} />
                <Radar dataKey="pct" stroke="#8B6CF0" fill="#8B6CF0" fillOpacity={0.35} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Category Breakdown */}
      <Card className="p-5 space-y-3">
        <h3 className="font-display text-base font-bold">Task Category Completion</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {categories.map((c) => (
            <div key={c.cat} className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span>{c.cat}</span>
                <span>{c.done}/{c.total} ({c.pct}%)</span>
              </div>
              <ProgressBar value={c.pct} color="var(--primary)" />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
