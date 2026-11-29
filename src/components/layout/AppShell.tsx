"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Home,
  CheckSquare,
  Target,
  Compass,
  BookOpen,
  Smile,
  Wind,
  Map,
  Users,
  BarChart3,
  ShoppingBag,
  Settings,
  Timer,
  Zap,
  Heart,
  Sparkles,
  Library,
  GraduationCap,
  Gem,
  Leaf,
} from "lucide-react";
import { cn, xpForLevel } from "@/lib/utils";
import { useNestStore } from "@/store/useNestStore";
import { ProgressBar } from "@/components/ui/primitives";
import { CelebrationModals } from "@/components/modals/CelebrationModals";

const NAV_ITEMS = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/tasks", label: "Tasks", icon: CheckSquare },
  { href: "/focus", label: "Focus Timer", icon: Timer },
  { href: "/areas", label: "Goals / Areas", icon: Target },
  { href: "/journeys", label: "Journeys", icon: Compass },
  { href: "/journal", label: "Journal", icon: BookOpen },
  { href: "/mood", label: "Mood", icon: Smile },
  { href: "/breathing", label: "Breathing", icon: Wind },
  { href: "/adventures", label: "Adventures", icon: Map },
  { href: "/community", label: "Community", icon: Users },
  { href: "/stats", label: "Stats", icon: BarChart3 },
  { href: "/pet", label: "Growth", icon: Sparkles },
  { href: "/companion", label: "Care", icon: Heart },
  { href: "/energy", label: "Energy", icon: Zap },
  { href: "/store", label: "Store", icon: ShoppingBag },
  { href: "/library", label: "Book Finder", icon: Library },
  { href: "/teacher", label: "AI Teacher", icon: GraduationCap },
  { href: "/settings", label: "Settings", icon: Settings },
];

const MOBILE_TABS = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/tasks", label: "Tasks", icon: CheckSquare },
  { href: "/focus", label: "Focus", icon: Timer },
  { href: "/library", label: "Books", icon: Library },
  { href: "/teacher", label: "Teacher", icon: GraduationCap },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const userName = useNestStore((s) => s.userName);
  const level = useNestStore((s) => s.level);
  const xp = useNestStore((s) => s.xp);
  const darkMode = useNestStore((s) => s.darkMode);
  const energy = useNestStore((s) => s.energy);
  const maxEnergy = useNestStore((s) => s.maxEnergy);
  const sprinkles = useNestStore((s) => s.sprinkles);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  const maxXp = xpForLevel(level);

  return (
    <div className="min-h-screen nest-blob-bg flex">
      <aside className="hidden lg:flex flex-col w-[228px] shrink-0 border-r border-[var(--card-border)] bg-[var(--card)]/85 backdrop-blur-md px-3.5 py-5 sticky top-0 h-screen">
        <Link href="/home" className="px-2.5 mb-5 flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-[var(--sage-soft)] flex items-center justify-center text-[var(--sage)]">
            <Leaf className="w-5 h-5" />
          </div>
          <div>
            <div className="font-display font-bold text-xl leading-none">Nest.</div>
            <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
              Grow gently, live fully
            </div>
          </div>
        </Link>

        <nav className="flex-1 overflow-y-auto space-y-0.5 pr-1" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2.5 px-3 py-2 rounded-2xl text-[13px] font-semibold transition-all",
                  active
                    ? "bg-[var(--primary-soft)] text-[var(--primary)] font-bold"
                    : "text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-black/5 dark:hover:bg-white/5"
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <Link
          href="/pet"
          className="mt-3 rounded-2xl bg-[var(--bg-soft)] border border-[var(--card-border)] p-3 hover:opacity-95 transition"
        >
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-8 h-8 rounded-full bg-[var(--sage-soft)] flex items-center justify-center text-[var(--sage)]">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-xs truncate">{userName}</div>
              <div className="text-[11px] text-[var(--text-muted)]">
                Explorer • Level {level}
              </div>
            </div>
          </div>
          <ProgressBar value={xp} max={maxXp} color="var(--primary)" height="h-1.5" />
          <div className="text-[10px] text-[var(--text-muted)] mt-1 flex justify-between items-center">
            <span>{xp} / {maxXp} XP</span>
            <span className="inline-flex items-center gap-0.5">
              <Zap className="w-3 h-3 text-[var(--gold)]" /> {energy}/{maxEnergy}
            </span>
          </div>
        </Link>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 pb-20 lg:pb-8">
        <header className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-[var(--card-border)] bg-[var(--card)]/80 backdrop-blur-md sticky top-0 z-30">
          <Link href="/home" className="flex items-center gap-2">
            <Leaf className="w-5 h-5 text-[var(--sage)]" />
            <span className="font-display font-bold text-lg">Nest.</span>
          </Link>
          <div className="flex items-center gap-2 text-xs font-bold">
            <Link href="/energy" className="rounded-full bg-[var(--gold-soft)] px-2.5 py-1 inline-flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-[var(--gold)]" /> {energy}
            </Link>
            <Link href="/store" className="rounded-full bg-[var(--purple-soft)] px-2.5 py-1 text-[var(--purple)] inline-flex items-center gap-1">
              <Gem className="w-3.5 h-3.5" /> {sprinkles}
            </Link>
            <Link href="/settings" className="rounded-full bg-black/5 dark:bg-white/10 p-1.5">
              <Settings className="w-4 h-4" />
            </Link>
          </div>
        </header>

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.1, ease: "easeOut" }}
          >
            {children}
          </motion.div>
        </main>
      </div>

      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[var(--card)]/95 backdrop-blur-md border-t border-[var(--card-border)] flex justify-around py-2 px-2"
        aria-label="Mobile navigation"
      >
        {MOBILE_TABS.map((tab) => {
          const active = pathname === tab.href;
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "flex flex-col items-center gap-0.5 px-3 py-1 rounded-2xl text-[11px] font-bold",
                active ? "text-[var(--primary)]" : "text-[var(--text-muted)]"
              )}
            >
              <Icon className="w-5 h-5" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </nav>

      <CelebrationModals />
    </div>
  );
}
