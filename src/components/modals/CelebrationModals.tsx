"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";
import { Modal, Button } from "@/components/ui/primitives";
import { Pando } from "@/components/pando/Pando";
import { useNestStore } from "@/store/useNestStore";
import { Sparkles, CheckCircle2 } from "lucide-react";
import { OnboardingModal } from "./OnboardingModal";

export function CelebrationModals() {
  const router = useRouter();
  const completionModal = useNestStore((s) => s.completionModal);
  const levelUpModal = useNestStore((s) => s.levelUpModal);
  const closeCompletion = useNestStore((s) => s.closeCompletionModal);
  const closeLevelUp = useNestStore((s) => s.closeLevelUpModal);
  const equippedOutfit = useNestStore((s) => s.equippedOutfit);

  useEffect(() => {
    if (completionModal?.open || levelUpModal?.open) {
      try {
        confetti({
          particleCount: levelUpModal?.open ? 90 : 45,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch {
        // Ignore in headless environments
      }
    }
  }, [completionModal?.open, levelUpModal?.open]);

  return (
    <>
      <OnboardingModal />
      <Modal
        open={Boolean(completionModal?.open)}
        onClose={closeCompletion}
        className="text-center"
      >
        <div className="flex flex-col items-center gap-3">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--sage)]">
            Task Completed!
          </span>
          <div className="font-display text-3xl font-bold text-[var(--purple)]">
            +{completionModal?.xp ?? 12} XP
          </div>
          <Pando state="celebrate" outfit={equippedOutfit} size={150} />
          <div className="w-full rounded-2xl bg-[var(--bg-soft)] p-3 flex items-center justify-between">
            <span className="font-bold text-sm">{completionModal?.title}</span>
            <CheckCircle2 className="w-5 h-5 text-[var(--sage)]" />
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Awesome job — keep rocking!
          </p>
          <Button onClick={closeCompletion} className="w-full">
            Continue
          </Button>
        </div>
      </Modal>

      <Modal
        open={Boolean(levelUpModal?.open)}
        onClose={closeLevelUp}
        className="text-center bg-gradient-to-b from-[#EDE6FF] via-[#FFFBF5] to-[#FFFBF5] dark:from-[#2E2546] dark:via-[#27242D] dark:to-[#27242D]"
      >
        <div className="flex flex-col items-center gap-3">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--purple-soft)] px-3 py-1 text-xs font-bold text-[var(--purple)]">
            <Sparkles className="w-3.5 h-3.5" /> Pando grew stronger!
          </div>
          <h2 className="font-display text-3xl font-bold text-[var(--purple)]">
            LEVEL UP!
          </h2>
          <p className="text-sm font-semibold text-[var(--text-muted)]">
            Explorer • Level {levelUpModal?.newLevel}
          </p>
          <Pando state="explorer" outfit="garden-explorer" size={160} />
          <div className="w-full rounded-2xl bg-[var(--card)] border border-[var(--card-border)] p-3.5">
            <div className="text-xs font-bold text-[var(--sage)] uppercase">Unlocked!</div>
            <div className="font-display font-bold text-base mt-0.5">
              {levelUpModal?.unlockedItem ?? "Explorer Hat"}
            </div>
            <div className="text-xs text-[var(--text-muted)]">Now available in Store!</div>
          </div>
          <div className="flex gap-2 w-full mt-1">
            <Button variant="soft" onClick={closeLevelUp} className="flex-1">
              Awesome!
            </Button>
            <Button
              onClick={() => {
                closeLevelUp();
                router.push("/store");
              }}
              className="flex-1"
            >
              Go to Store
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
