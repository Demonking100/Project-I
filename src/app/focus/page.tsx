"use client";

import React, { useEffect, useRef, useState } from "react";
import { Card, Tabs, Button } from "@/components/ui/primitives";
import { Pando } from "@/components/pando/Pando";
import { FocusShieldPanel } from "@/features/focus/FocusShieldPanel";
import { useNestStore } from "@/store/useNestStore";
import { formatDuration } from "@/lib/utils";
import { playChime } from "@/lib/sound";
import {
  Play,
  Pause,
  RotateCcw,
  Zap,
  Shield,
  Maximize2,
  AlertTriangle,
  Volume2,
  VolumeX,
  CheckCircle2,
} from "lucide-react";

type FocusTab = "pomodoro" | "stopwatch" | "custom";

export default function FocusPage() {
  const { sessionsDone, equippedOutfit, incrementFocusSession, soundHaptics, tasks } =
    useNestStore();
  const [mode, setMode] = useState<FocusTab>("pomodoro");
  const [customMinutes, setCustomMinutes] = useState(30);
  const [focusGoal, setFocusGoal] = useState(tasks[0]?.title || "Deep Study Session");
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [focusLock, setFocusLock] = useState(true);
  const [zenOverlay, setZenOverlay] = useState(false);
  const [ambientOn, setAmbientOn] = useState(false);
  const [tabSwitches, setTabSwitches] = useState(0);
  const [nudgeVisible, setNudgeVisible] = useState(false);
  const noiseRef = useRef<{ stop: () => void } | null>(null);

  useEffect(() => {
    setRunning(false);
    if (mode === "pomodoro") setSeconds(25 * 60);
    else if (mode === "stopwatch") setSeconds(0);
    else setSeconds(Math.max(1, customMinutes) * 60);
  }, [mode, customMinutes]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSeconds((prev) => {
        if (mode === "stopwatch") return prev + 1;
        if (prev <= 1) {
          setRunning(false);
          setZenOverlay(false);
          incrementFocusSession(mode === "pomodoro" ? 25 : customMinutes);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, mode, customMinutes, incrementFocusSession]);

  // Web Audio Brown Noise for Deep Focus
  useEffect(() => {
    if (!ambientOn) {
      noiseRef.current?.stop();
      noiseRef.current = null;
      return;
    }
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 0.25;
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      src.connect(ctx.destination);
      src.start();
      noiseRef.current = {
        stop: () => {
          src.stop();
          ctx.close().catch(() => {});
        },
      };
    } catch {
      // Ignore if AudioContext unavailable
    }
    return () => {
      noiseRef.current?.stop();
      noiseRef.current = null;
    };
  }, [ambientOn]);

  // Detect tab switching / leaving Nest while Focus Lock is active
  useEffect(() => {
    if (!running || !focusLock) return;
    const onVis = () => {
      if (document.hidden) {
        setTabSwitches((c) => c + 1);
        setNudgeVisible(true);
        if (soundHaptics) playChime("alert");
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [running, focusLock, soundHaptics]);

  const totalTarget = mode === "pomodoro" ? 25 * 60 : Math.max(1, customMinutes) * 60;
  const elapsedSeconds = mode === "stopwatch" ? seconds : Math.max(0, totalTarget - seconds);
  const progress =
    mode === "stopwatch"
      ? ((seconds % 3600) / 3600) * 100
      : (elapsedSeconds / totalTarget) * 100;

  const finishEarly = () => {
    const minsLogged = Math.max(1, Math.round(elapsedSeconds / 60));
    setRunning(false);
    setZenOverlay(false);
    incrementFocusSession(minsLogged);
    setSeconds(mode === "stopwatch" ? 0 : totalTarget);
  };

  const toggleZenMode = () => {
    if (!zenOverlay) {
      setZenOverlay(true);
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      setZenOverlay(false);
      if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 text-center">
      {/* Fullscreen Zen Focus Overlay */}
      {zenOverlay && (
        <div className="fixed inset-0 z-50 bg-[var(--bg)] nest-blob-bg flex flex-col items-center justify-center p-6 gap-6">
          <div className="text-xs font-bold uppercase tracking-widest text-[var(--sage)]">
            Zen Focus Lock Active • Stay in Nest
          </div>
          <div className="font-display text-2xl font-bold">{focusGoal}</div>
          <div className="font-display text-6xl font-bold tracking-tight">
            {formatDuration(seconds)}
          </div>
          <Pando state={running ? "studying" : "idle"} outfit={equippedOutfit} size={200} />
          <div className="flex items-center gap-3">
            <Button onClick={() => setRunning((r) => !r)}>
              {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {running ? "Pause" : "Resume"}
            </Button>
            <Button variant="soft" onClick={() => setAmbientOn((a) => !a)}>
              {ambientOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              Brown Noise
            </Button>
            <Button variant="ghost" onClick={toggleZenMode}>
              Exit Zen
            </Button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-left">
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Focus Timer</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Set your own time, lock distractions, and log real study minutes.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="soft"
            onClick={() => setAmbientOn((a) => !a)}
            className="text-xs px-3.5 py-2"
          >
            {ambientOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            Focus Noise
          </Button>
          <Button variant="soft" onClick={toggleZenMode} className="text-xs px-3.5 py-2">
            <Maximize2 className="w-3.5 h-3.5" /> Zen Lock
          </Button>
        </div>
      </div>

      {nudgeVisible && (
        <div className="rounded-2xl bg-[var(--primary-soft)] border border-[var(--primary)]/30 px-4 py-3 flex items-center justify-between text-xs font-bold text-[var(--primary)]">
          <span className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            Pando caught {tabSwitches} tab switch{tabSwitches > 1 ? "es" : ""}! Stay locked in!
          </span>
          <button type="button" onClick={() => setNudgeVisible(false)} className="underline cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      <Tabs
        value={mode}
        onChange={setMode}
        items={[
          { value: "pomodoro", label: "Pomodoro (25m)" },
          { value: "custom", label: "Custom Timer" },
          { value: "stopwatch", label: "Stopwatch" },
        ]}
      />

      {mode === "custom" && (
        <Card className="p-4 flex flex-wrap items-center justify-center gap-3">
          <span className="text-xs font-bold text-[var(--text-muted)]">Minutes:</span>
          <input
            type="number"
            min={1}
            max={180}
            value={customMinutes}
            onChange={(e) => setCustomMinutes(Math.max(1, Math.min(180, Number(e.target.value) || 1)))}
            className="w-20 text-center rounded-xl bg-[var(--bg-soft)] border border-[var(--card-border)] py-1.5 font-display font-bold text-sm outline-none"
          />
          {[10, 20, 45, 60, 90].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setCustomMinutes(m)}
              className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                customMinutes === m
                  ? "bg-[var(--primary)] text-white"
                  : "bg-[var(--bg-soft)] border border-[var(--card-border)]"
              }`}
            >
              {m}m
            </button>
          ))}
        </Card>
      )}

      <Card className="p-7 flex flex-col items-center gap-5">
        <input
          value={focusGoal}
          onChange={(e) => setFocusGoal(e.target.value)}
          placeholder="What are you studying right now?"
          className="w-full max-w-sm text-center rounded-full bg-[var(--bg-soft)] border border-[var(--card-border)] px-4 py-2 text-xs font-bold outline-none focus:ring-2 focus:ring-[var(--sage)]"
        />

        <div className="relative w-64 h-64 rounded-full flex flex-col items-center justify-center border-[10px] border-[var(--sage-soft)]">
          <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="var(--sage)"
              strokeWidth="6"
              strokeDasharray={282.7}
              strokeDashoffset={282.7 - (282.7 * Math.min(100, progress)) / 100}
              strokeLinecap="round"
            />
          </svg>
          <span className="text-xs font-bold text-[var(--text-muted)] uppercase">Focus Time</span>
          <div className="font-display text-4xl font-bold tracking-tight">
            {formatDuration(seconds)}
          </div>
          <Pando state={running ? "studying" : "idle"} outfit={equippedOutfit} size={115} />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <Button
            onClick={() => {
              setRunning((r) => !r);
              if (soundHaptics) playChime("pop");
            }}
            className="px-7"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {running ? "Pause" : "Start Focus"}
          </Button>
          {elapsedSeconds >= 10 && (
            <Button variant="secondary" onClick={finishEarly}>
              <CheckCircle2 className="w-4 h-4" /> Complete & Log
            </Button>
          )}
          <Button
            variant="soft"
            aria-label="Reset timer"
            onClick={() => {
              setRunning(false);
              setTabSwitches(0);
              setNudgeVisible(false);
              setSeconds(mode === "stopwatch" ? 0 : totalTarget);
            }}
          >
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>

        <div className="w-full pt-4 border-t border-[var(--card-border)] flex items-center justify-between text-xs font-bold">
          <span className="flex items-center gap-1.5 text-[var(--text-muted)]">
            <Shield className="w-4 h-4 text-[var(--sage)]" /> Focus Lock (Detect tab switches)
          </span>
          <button
            type="button"
            onClick={() => setFocusLock((v) => !v)}
            className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${
              focusLock ? "bg-[var(--sage)]" : "bg-black/15"
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white transition-transform ${
                focusLock ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>
      </Card>

      <div className="flex items-center justify-between px-2 text-xs font-bold text-[var(--text-muted)]">
        <span>Sessions completed: {sessionsDone}</span>
        <span className="flex items-center gap-1 text-[var(--gold)]">
          <Zap className="w-3.5 h-3.5 fill-current" /> +5 Energy & XP on finish
        </span>
      </div>

      <FocusShieldPanel isRunning={running} />
    </div>
  );
}
