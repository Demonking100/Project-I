"use client";

import React, { useEffect, useState } from "react";
import { Card, Button } from "@/components/ui/primitives";
import { useNestStore } from "@/store/useNestStore";
import {
  saveEncryptedKeyConfig,
  loadEncryptedKeyConfig,
  clearEncryptedKeyConfig,
  detectProviderFromKey,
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
  Cpu,
} from "lucide-react";

const ACCENT_DOTS: Array<{ id: "coral" | "sage" | "purple" | "sky" | "gold"; hex: string }> = [
  { id: "coral", hex: "#FF6B4A" },
  { id: "sage", hex: "#7FA65A" },
  { id: "purple", hex: "#8B6CF0" },
  { id: "sky", hex: "#9FD3F2" },
  { id: "gold", hex: "#F6B73C" },
];

const PROVIDER_LABELS: Record<string, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic Claude",
  google: "Google Gemini",
  openrouter: "OpenRouter",
  groq: "Groq (Free tier!)",
};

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

  const [apiKey, setApiKey] = useState("");
  const [detectedProvider, setDetectedProvider] = useState<string>("");
  const [detectedModel, setDetectedModel] = useState<string>("");
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    loadEncryptedKeyConfig().then((cfg) => {
      if (cfg) {
        setApiKey(cfg.apiKey);
        setDetectedProvider(cfg.provider);
        setDetectedModel(cfg.model);
      }
    });
  }, []);

  const handleKeyChange = (raw: string) => {
    setApiKey(raw);
    if (raw.trim().length > 8) {
      const { provider, model } = detectProviderFromKey(raw);
      setDetectedProvider(provider);
      setDetectedModel(model);
    } else {
      setDetectedProvider("");
      setDetectedModel("");
    }
  };

  const handleSaveKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKey.trim() || !detectedProvider) return;
    await saveEncryptedKeyConfig({
      provider: detectedProvider as Parameters<typeof saveEncryptedKeyConfig>[0]["provider"],
      model: detectedModel,
      apiKey: apiKey.trim(),
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold">Settings</h1>
        <p className="text-sm text-[var(--text-muted)]">Customize your cozy space and AI Teacher keys.</p>
      </div>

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
          <span className="text-xs text-[var(--text-muted)]">v1.1.0</span>
        </div>

        <button
          type="button"
          onClick={() => {
            if (confirmReset) {
              resetProgress();
              setConfirmReset(false);
            } else {
              setConfirmReset(true);
              setTimeout(() => setConfirmReset(false), 3000);
            }
          }}
          className="w-full p-4 flex items-center justify-between text-[var(--primary)] hover:bg-black/5 cursor-pointer"
        >
          <span className="flex items-center gap-3 text-sm font-bold">
            <LogOut className="w-4 h-4" />
            {confirmReset ? "Are you sure? Tap again to confirm" : "Reset Progress (Start Fresh)"}
          </span>
          <span className="text-xs font-semibold">Level 1</span>
        </button>
      </Card>

      {/* BYOK API Keys — Auto-detect */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2">
          <KeyRound className="w-5 h-5 text-[var(--purple)]" />
          <h2 className="font-display text-lg font-bold">AI Teacher — API Key (BYOK)</h2>
        </div>
        <p className="text-xs text-[var(--text-muted)]">
          Paste any API key — provider is auto-detected from the key prefix. Keys are encrypted
          client-side (WebCrypto AES-GCM in IndexedDB) and never stored on the server.
        </p>

        <div className="rounded-2xl bg-[var(--bg-soft)] border border-[var(--card-border)] p-3 text-xs space-y-1">
          <div className="font-bold text-[var(--text-muted)] mb-1">Supported providers:</div>
          <div className="grid grid-cols-2 gap-1">
            <span><code className="text-[var(--purple)]">sk-...</code> OpenAI</span>
            <span><code className="text-[var(--purple)]">sk-ant-...</code> Anthropic</span>
            <span><code className="text-[var(--purple)]">AIza...</code> Google Gemini</span>
            <span><code className="text-[var(--purple)]">gsk_...</code> Groq (fast + free tier)</span>
            <span><code className="text-[var(--purple)]">sk-or-...</code> OpenRouter</span>
          </div>
        </div>

        <form onSubmit={handleSaveKey} className="space-y-3">
          <div>
            <label className="block text-xs font-bold mb-1">API Key</label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => handleKeyChange(e.target.value)}
              placeholder="Paste any API key — auto-detected!"
              className="w-full rounded-2xl border border-[var(--card-border)] bg-[var(--bg-soft)] px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[var(--purple)]"
            />
            {detectedProvider && (
              <div className="mt-1.5 flex items-center gap-1.5 text-xs font-bold text-[var(--sage)]">
                <Cpu className="w-3 h-3" />
                Detected: {PROVIDER_LABELS[detectedProvider] ?? detectedProvider} — {detectedModel}
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <Button type="submit" disabled={!detectedProvider}>
              {savedNotice ? (
                <>
                  <Check className="w-4 h-4" /> Saved Encrypted!
                </>
              ) : (
                "Save Key"
              )}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={async () => {
                await clearEncryptedKeyConfig();
                setApiKey("");
                setDetectedProvider("");
                setDetectedModel("");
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
