"use client";

import React, { useState } from "react";
import { Card, Button, Chip } from "@/components/ui/primitives";
import { useNestStore } from "@/store/useNestStore";
import { Shield, Plus, X, Youtube, Download, MonitorPlay, Ban, Puzzle } from "lucide-react";

function extractYoutubeId(url: string): string | null {
  const m = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/
  );
  return m ? m[1] : null;
}

export function FocusShieldPanel({ isRunning }: { isRunning: boolean }) {
  const {
    blockedSites,
    youtubeStudyOnly,
    addBlockedSite,
    removeBlockedSite,
    setYoutubeStudyOnly,
  } = useNestStore();

  const [siteInput, setSiteInput] = useState("");
  const [ytInput, setYtInput] = useState("");
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);

  const handleAddSite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!siteInput.trim()) return;
    addBlockedSite(siteInput);
    setSiteInput("");
  };

  const handleLoadYt = (e: React.FormEvent) => {
    e.preventDefault();
    const id = extractYoutubeId(ytInput.trim());
    if (id) setActiveVideoId(id);
  };

  const downloadWindowsShield = () => {
    const domains = youtubeStudyOnly
      ? blockedSites.filter((s) => !s.includes("youtube.com"))
      : Array.from(new Set([...blockedSites, "youtube.com", "www.youtube.com"]));

    const lines = domains.flatMap((d) => [
      `127.0.0.1 ${d} # NEST-FOCUS-SHIELD`,
      `127.0.0.1 www.${d.replace(/^www\./, "")} # NEST-FOCUS-SHIELD`,
    ]);

    const ps1 = `# Nest Focus Shield - Temporary Windows Hosts Blocker
# Run as Administrator when starting your Focus Timer.
$hostsPath = "$env:SystemRoot\\System32\\drivers\\etc\\hosts"
$entries = @(
${lines.map((l) => `  "${l}"`).join("\n")}
)

Write-Host "Activating Nest Focus Shield (blocking ${domains.length} distraction domains)..." -ForegroundColor Green
Add-Content -Path $hostsPath -Value $entries
ipconfig /flushdns | Out-Null

Write-Host "Focus Shield ACTIVE! Press ENTER when your timer finishes to unblock." -ForegroundColor Cyan
Read-Host | Out-Null

$cleaned = Get-Content $hostsPath | Where-Object { $_ -notmatch "# NEST-FOCUS-SHIELD" }
Set-Content -Path $hostsPath -Value $cleaned
ipconfig /flushdns | Out-Null
Write-Host "Focus Shield deactivated. Welcome back!" -ForegroundColor Yellow
`;

    const blob = new Blob([ps1], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "nest-focus-shield.ps1";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4 text-left">
      <Card className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-[var(--sage)]" />
            <h2 className="font-display font-bold text-base">
              Distraction Shield {isRunning && <span className="text-xs text-[var(--primary)] ml-1">(ACTIVE)</span>}
            </h2>
          </div>
          <Button variant="soft" onClick={downloadWindowsShield} className="text-xs px-3.5 py-1.5">
            <Download className="w-3.5 h-3.5" /> Windows Blocker (.ps1)
          </Button>
        </div>

        <p className="text-xs text-[var(--text-muted)]">
          Block distracting websites across your browser or PC during study sessions.
        </p>

        {/* Browser Extension Info */}
        <div className="rounded-2xl bg-[var(--purple-soft)]/50 border border-[var(--purple)]/20 p-3 text-xs space-y-1">
          <div className="font-bold flex items-center gap-1.5 text-[var(--purple)]">
            <Puzzle className="w-4 h-4" /> Chrome / Edge Extension Included
          </div>
          <p className="text-[var(--text-muted)]">
            Open <code className="font-mono">chrome://extensions</code>, enable Developer Mode, and click{" "}
            <strong>Load unpacked</strong> on <code className="font-mono">extension/nest-focus-shield</code> to block these sites &amp; YouTube Shorts browser-wide.
          </p>
        </div>

        {/* YouTube Study-Only Toggle */}
        <div className="flex items-center justify-between rounded-2xl bg-[var(--bg-soft)] p-3 border border-[var(--card-border)]">
          <div className="flex items-center gap-2.5">
            <Youtube className="w-4 h-4 text-[var(--primary)]" />
            <div>
              <div className="text-xs font-bold">YouTube: Study-Only Mode</div>
              <div className="text-[11px] text-[var(--text-muted)]">
                {youtubeStudyOnly
                  ? "Allowed only via Study Theater below (no Shorts or feed)"
                  : "YouTube is fully blocked during focus"}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setYoutubeStudyOnly(!youtubeStudyOnly)}
            aria-label="Toggle YouTube Study-Only Mode"
            className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${
              youtubeStudyOnly ? "bg-[var(--sage)]" : "bg-black/15"
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white transition-transform ${
                youtubeStudyOnly ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        {/* Blocked Domains */}
        <form onSubmit={handleAddSite} className="flex gap-2">
          <input
            value={siteInput}
            onChange={(e) => setSiteInput(e.target.value)}
            placeholder="Block a site (e.g. instagram.com, chess.com)..."
            className="flex-1 rounded-full bg-[var(--bg-soft)] border border-[var(--card-border)] px-4 py-2 text-xs outline-none focus:ring-2 focus:ring-[var(--sage)]"
          />
          <Button type="submit" variant="secondary" className="text-xs px-4 py-2">
            <Plus className="w-3.5 h-3.5" /> Add
          </Button>
        </form>

        <div className="flex flex-wrap gap-1.5">
          {blockedSites.map((site) => (
            <Chip key={site} className="pr-2">
              <Ban className="w-3 h-3 text-[var(--primary)]" />
              <span>{site}</span>
              <button
                type="button"
                aria-label={`Remove ${site}`}
                onClick={() => removeBlockedSite(site)}
                className="ml-1 hover:text-[var(--primary)] cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </Chip>
          ))}
        </div>
      </Card>

      {/* Study-Only YouTube Theater */}
      {youtubeStudyOnly && (
        <Card className="p-5 space-y-3">
          <div className="flex items-center gap-2">
            <MonitorPlay className="w-4 h-4 text-[var(--purple)]" />
            <h3 className="font-display font-bold text-sm">
              YouTube Study Theater (Zero Shorts / Zero Feed)
            </h3>
          </div>
          <form onSubmit={handleLoadYt} className="flex gap-2">
            <input
              value={ytInput}
              onChange={(e) => setYtInput(e.target.value)}
              placeholder="Paste a YouTube lecture link..."
              className="flex-1 rounded-full bg-[var(--bg-soft)] border border-[var(--card-border)] px-4 py-2 text-xs outline-none"
            />
            <Button type="submit" variant="soft" className="text-xs px-4 py-2">
              Watch Lecture
            </Button>
          </form>
          {activeVideoId && (
            <div className="aspect-video w-full rounded-2xl overflow-hidden border border-[var(--card-border)] bg-black">
              <iframe
                className="w-full h-full"
                src={`https://www.youtube-nocookie.com/embed/${activeVideoId}?rel=0&modestbranding=1`}
                title="YouTube Study Lecture"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
