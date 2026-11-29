"use client";

import React, { useEffect, useState } from "react";
import { Card, Button } from "@/components/ui/primitives";
import { useNestStore } from "@/store/useNestStore";
import {
  saveEncryptedKeyConfig,
  loadEncryptedKeyConfig,
  clearEncryptedKeyConfig,
  LLMProvider,
} from "@/lib/cryptoKeys";
import {
  User,
  Bell,
  Clock,
  Volume2,
  Palette,
  Globe,
  Shield,
  Info,
  LogOut,
  KeyRound,
  Moon,
  Sun,
  Check,
} from "lucide-react";

const PROVIDER_MODELS: Record<LLMProvider, string[]> = {
  openai: ["gpt-4o-mini", "gpt-4o"],
  anthropic: ["claude-3-5-sonnet-latest", "claude-3-5-haiku-latest"],
  google: ["gemini-2.5-flash", "gemini-2.5-pro"],
  openrouter: ["openai/gpt-4o-mini", "anthropic/claude-3.5-sonnet"],
};

const ACCENT_DOTS: Array<{ id: "coral" | "sage" | "purple" | "sky" | "gold"; hex: string }> = [
  { id: "coral", hex: "#FF6B4A" },
  { id: "sage", hex: "#7FA65A" },
  { id: "purple", hex: "#8B6CF0" },
  { id: "sky", hex: "#9FD3F2" },
  { id: "gold", hex: "#F6B73C" },
];

export default function SettingsPage() {
  const {
    userName,
    darkMode,
    toggleDarkMode,
    themeAccent,
    focusReminders,
    soundHaptics,
    language,
    setSettings,
    resetProgress,
  } = useNestStore();

  const [provider, setProvider] = useState<LLMProvider>("openai");
  const [model, setModel] = useState("gpt-4o-mini");
  const [apiKey, setApiKey] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    loadEncryptedKeyConfig().then((cfg) => {
      if (cfg) {
        setProvider(cfg.provider);
        setModel(cfg.model);
        setApiKey(cfg.apiKey);
      }
    });
  }, []);

  const handleSaveKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKey.trim()) return;
    await saveEncryptedKeyConfig({ provider, model, apiKey: apiKey.trim() });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Settings</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Customize your cozy space and AI Teacher keys.
        </p>
      </div>

      {/* Main Settings List */}
      <Card className="divide-y divide-[var(--card-border)] p-0 overflow-hidden">
        <div className="p-4 flex items-center justify-between">
          <span className="flex items-center gap-3 text-sm font-bold">
            <User className="w-4 h-4 text-[var(--text-muted)]" /> Account
          </span>
          <span className="text-xs font-semibold text-[var(--text-muted)]">{userName}</span>
        </div>

        <div className="p-4 flex items-center justify-between">
          <span className="flex items-center gap-3 text-sm font-bold">
            <Bell className="w-4 h-4 text-[var(--text-muted)]" /> Notifications
          </span>
          <span className="text-xs font-semibold text-[var(--sage)]">Gentle</span>
        </div>

        <div className="p-4 flex items-center justify-between">
          <span className="flex items-center gap-3 text-sm font-bold">
            <Clock className="w-4 h-4 text-[var(--text-muted)]" /> Focus Reminders
          </span>
          <button
            type="button"
            onClick={() => setSettings({ focusReminders: !focusReminders })}
            aria-label="Toggle focus reminders"
            className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${
              focusReminders ? "bg-[var(--sage)]" : "bg-black/15"
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white transition-transform ${
                focusReminders ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        <div className="p-4 flex items-center justify-between">
          <span className="flex items-center gap-3 text-sm font-bold">
            <Volume2 className="w-4 h-4 text-[var(--text-muted)]" /> Sound & Haptics
          </span>
          <button
            type="button"
            onClick={() => setSettings({ soundHaptics: !soundHaptics })}
            aria-label="Toggle sound and haptics"
            className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${
              soundHaptics ? "bg-[var(--sage)]" : "bg-black/15"
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white transition-transform ${
                soundHaptics ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        <div className="p-4 flex items-center justify-between gap-4">
          <span className="flex items-center gap-3 text-sm font-bold">
            <Palette className="w-4 h-4 text-[var(--text-muted)]" /> Appearance
          </span>
          <div className="flex items-center gap-2">
            {ACCENT_DOTS.map((d) => (
              <button
                key={d.id}
                type="button"
                aria-label={`Accent ${d.id}`}
                onClick={() => setSettings({ themeAccent: d.id })}
                className={`w-5 h-5 rounded-full cursor-pointer ${
                  themeAccent === d.id ? "ring-2 ring-offset-2 ring-[var(--text)]" : ""
                }`}
                style={{ backgroundColor: d.hex }}
              />
            ))}
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label="Toggle dark mode"
              className="ml-2 p-1.5 rounded-full bg-black/5 dark:bg-white/10 cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="p-4 flex items-center justify-between">
          <span className="flex items-center gap-3 text-sm font-bold">
            <Globe className="w-4 h-4 text-[var(--text-muted)]" /> Language
          </span>
          <select
            value={language}
            onChange={(e) =>
              setSettings({ language: e.target.value as "English" | "Hindi" | "Hinglish" })
            }
            className="text-xs font-bold bg-[var(--bg-soft)] rounded-xl px-3 py-1.5 outline-none"
          >
            <option value="English">English</option>
            <option value="Hinglish">Hinglish</option>
            <option value="Hindi">Hindi</option>
          </select>
        </div>

        <div className="p-4 flex items-center justify-between">
          <span className="flex items-center gap-3 text-sm font-bold">
            <Shield className="w-4 h-4 text-[var(--text-muted)]" /> Privacy
          </span>
          <span className="text-xs text-[var(--text-muted)]">Keys stay on-device</span>
        </div>

        <div className="p-4 flex items-center justify-between">
          <span className="flex items-center gap-3 text-sm font-bold">
            <Info className="w-4 h-4 text-[var(--text-muted)]" /> About Nest
          </span>
          <span className="text-xs text-[var(--text-muted)]">v1.0.0</span>
        </div>

        <button
          type="button"
          onClick={resetProgress}
          className="w-full p-4 flex items-center justify-between text-[var(--primary)] hover:bg-black/5 cursor-pointer"
        >
          <span className="flex items-center gap-3 text-sm font-bold">
            <LogOut className="w-4 h-4" /> Reset Progress (Start Fresh)
          </span>
          <span className="text-xs font-semibold">Level 1</span>
        </button>
      </Card>

      {/* BYOK API Keys Section */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2">
          <KeyRound className="w-5 h-5 text-[var(--purple)]" />
          <h2 className="font-display text-lg font-bold">AI Teacher — API Keys (BYOK)</h2>
        </div>
        <p className="text-xs text-[var(--text-muted)]">
          Your API key is encrypted client-side (WebCrypto AES-GCM in IndexedDB) and sent
          per-request via header. Never logged or stored on the server.
        </p>

        <form onSubmit={handleSaveKey} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Provider</label>
              <select
                value={provider}
                onChange={(e) => {
                  const p = e.target.value as LLMProvider;
                  setProvider(p);
                  setModel(PROVIDER_MODELS[p][0]);
                }}
                className="w-full rounded-2xl border border-[var(--card-border)] bg-[var(--bg-soft)] px-3 py-2.5 text-sm outline-none"
              >
                <option value="openai">OpenAI</option>
                <option value="anthropic">Anthropic</option>
                <option value="google">Google Gemini</option>
                <option value="openrouter">OpenRouter</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Model</label>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="w-full rounded-2xl border border-[var(--card-border)] bg-[var(--bg-soft)] px-3 py-2.5 text-sm outline-none"
              >
                {PROVIDER_MODELS[provider].map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">API Key</label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-... or AIza..."
              className="w-full rounded-2xl border border-[var(--card-border)] bg-[var(--bg-soft)] px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[var(--purple)]"
            />
          </div>

          <div className="flex items-center gap-3">
            <Button type="submit">
              {savedNotice ? (
                <>
                  <Check className="w-4 h-4" /> Saved Encrypted!
                </>
              ) : (
                "Save Encrypted Key"
              )}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={async () => {
                await clearEncryptedKeyConfig();
                setApiKey("");
              }}
            >
              Clear
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
