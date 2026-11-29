"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { PandoState } from "@/store/useNestStore";
import { playChime } from "@/lib/sound";

interface PandoProps {
  state?: PandoState;
  outfit?: string;
  size?: number;
  className?: string;
  interactive?: boolean;
}

const HOODIE_PALETTE: Record<
  string,
  { main: string; light: string; dark: string; trim: string }
> = {
  "sage-hoodie": { main: "#7FA65A", light: "#9EC27B", dark: "#5D803E", trim: "#D6E8C3" },
  "garden-explorer": { main: "#789E55", light: "#95B972", dark: "#567539", trim: "#E5D2A8" },
  "scholar-set": { main: "#63739E", light: "#8293BF", dark: "#465378", trim: "#F6C860" },
  "cherry-blossom": { main: "#F098AE", light: "#FFB8CA", dark: "#CE7289", trim: "#FFEBF0" },
  "cozy-weekend": { main: "#D6945C", light: "#EAB07D", dark: "#AE703C", trim: "#FAE5D0" },
  "astronaut-suit": { main: "#E2E8F5", light: "#F5F8FF", dark: "#B7C2DC", trim: "#8B6CF0" },
};

export function Pando({
  state = "idle",
  outfit = "sage-hoodie",
  size = 160,
  className = "",
  interactive = true,
}: PandoProps) {
  const [blink, setBlink] = useState(false);
  const [booped, setBooped] = useState(false);

  useEffect(() => {
    const id = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 120);
    }, 2800);
    return () => clearInterval(id);
  }, []);

  const pal = HOODIE_PALETTE[outfit] ?? HOODIE_PALETTE["sage-hoodie"];
  const isSleeping = state === "sleeping";
  const isCelebrate = state === "celebrate" || state === "happy" || booped;
  const isThinking = state === "thinking";
  const isStudying = state === "studying";
  const isEating = state === "eating";
  const isBreathing = state === "breathing";
  const isSad = state === "sad";
  const hasExplorerHat = state === "explorer" || outfit === "garden-explorer";

  const handleBoop = () => {
    if (!interactive) return;
    setBooped(true);
    playChime("pop");
    setTimeout(() => setBooped(false), 750);
  };

  const bodyAnim = isCelebrate
    ? { y: [0, -10, 0], rotate: [0, -3, 3, 0], scale: [1, 1.03, 1] }
    : isBreathing
      ? { scale: [1, 1.06, 1] }
      : isThinking
        ? { rotate: [0, -4, 0], y: [0, -2, 0] }
        : { y: [0, -3.5, 0] };

  const bodyTransition = isCelebrate
    ? { duration: 0.65, repeat: Infinity, ease: "easeInOut" as const }
    : isBreathing
      ? { duration: 3.2, repeat: Infinity, ease: "easeInOut" as const }
      : { duration: 1.5, repeat: Infinity, ease: "easeInOut" as const };

  return (
    <motion.div
      onClick={handleBoop}
      whileHover={interactive ? { scale: 1.04 } : undefined}
      whileTap={interactive ? { scale: 0.93, rotate: -2 } : undefined}
      transition={{ type: "spring", stiffness: 500, damping: 22 }}
      className={`relative inline-flex items-center justify-center select-none ${
        interactive ? "cursor-pointer" : ""
      } ${className}`}
      style={{ width: size, height: size }}
      aria-label={`Pando the panda (${state})`}
    >
      {/* Warm Cozy Glow */}
      <div
        className="absolute inset-3 rounded-full blur-xl opacity-55 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(168,198,134,0.55) 0%, rgba(255,184,198,0.22) 60%, transparent 80%)",
        }}
      />

      {/* Boop Heart Burst */}
      <AnimatePresence>
        {booped && (
          <motion.span
            initial={{ opacity: 0, y: 6, scale: 0.5 }}
            animate={{ opacity: 1, y: -22, scale: 1.25 }}
            exit={{ opacity: 0, y: -34 }}
            transition={{ duration: 0.45 }}
            className="absolute -top-2 z-20 text-lg pointer-events-none"
          >
            💖
          </motion.span>
        )}
      </AnimatePresence>

      {/* Sleeping Zzz */}
      {isSleeping && (
        <motion.span
          className="absolute -top-1 right-4 font-display font-bold text-[var(--purple)] text-sm pointer-events-none"
          animate={{ y: [0, -14], opacity: [0, 1, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          zZz
        </motion.span>
      )}

      {/* Celebrate Sparkles */}
      {(state === "celebrate" || booped) && (
        <>
          <motion.span
            className="absolute top-1 left-2 text-base pointer-events-none"
            animate={{ y: [0, -7, 0], scale: [0.85, 1.25, 0.85] }}
            transition={{ duration: 0.7, repeat: Infinity }}
          >
            ✨
          </motion.span>
          <motion.span
            className="absolute top-1 right-2 text-base pointer-events-none"
            animate={{ y: [0, -9, 0], scale: [1, 1.3, 1] }}
            transition={{ duration: 0.8, repeat: Infinity, delay: 0.2 }}
          >
            🌟
          </motion.span>
        </>
      )}

      <motion.svg
        viewBox="0 0 220 220"
        className="w-full h-full drop-shadow-md"
        animate={bodyAnim}
        transition={bodyTransition}
      >
        <defs>
          <radialGradient id="pandoFace" cx="50%" cy="38%" r="60%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="80%" stopColor="#FBF6EE" />
            <stop offset="100%" stopColor="#EFE6D8" />
          </radialGradient>
          <linearGradient id="hoodieGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={pal.light} />
            <stop offset="100%" stopColor={pal.main} />
          </linearGradient>
          <radialGradient id="cheekBlush" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FF9BB0" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#FFB8C6" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ground Shadow */}
        <ellipse cx="110" cy="199" rx="50" ry="9" fill="rgba(75,58,36,0.14)" />

        {/* Ears */}
        <motion.g
          animate={
            isCelebrate
              ? { rotate: [-5, 5, -5] }
              : { rotate: [-1.5, 1.5, -1.5] }
          }
          transition={{ duration: 0.7, repeat: Infinity }}
          style={{ originX: "110px", originY: "74px" }}
        >
          <circle cx="62" cy="54" r="19" fill="#2A2833" />
          <circle cx="62" cy="54" r="10" fill="#464352" />
          <circle cx="158" cy="54" r="19" fill="#2A2833" />
          <circle cx="158" cy="54" r="10" fill="#464352" />
        </motion.g>

        {/* Explorer Hat */}
        {hasExplorerHat && (
          <g>
            <ellipse cx="110" cy="49" rx="48" ry="11" fill="#8D7A52" />
            <path d="M74 47 C78 23, 142 23, 146 47 Z" fill="#A89365" />
            <rect x="75" y="40" width="70" height="6" rx="3" fill={pal.main} />
            <circle cx="110" cy="43" r="4" fill="#F6B73C" />
          </g>
        )}

        {/* Body / Hoodie */}
        <path
          d="M58 134 C58 112, 162 112, 162 134 L168 175 C168 188, 150 194, 110 194 C70 194, 52 188, 52 175 Z"
          fill="url(#hoodieGrad)"
          stroke={pal.dark}
          strokeWidth="2"
        />

        {/* Hoodie Collar & Rim */}
        <path
          d="M72 126 Q110 142 148 126"
          fill="none"
          stroke={pal.dark}
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* Kangaroo Pocket */}
        <path
          d="M82 156 L138 156 L143 179 C143 184, 77 184, 77 179 Z"
          fill={pal.dark}
          opacity="0.45"
        />
        <path
          d="M84 158 L136 158"
          stroke={pal.trim}
          strokeWidth="1.5"
          strokeDasharray="3 3"
        />

        {/* Hoodie Drawstrings */}
        <line x1="97" y1="130" x2="95" y2="148" stroke={pal.trim} strokeWidth="3.5" strokeLinecap="round" />
        <line x1="123" y1="130" x2="125" y2="148" stroke={pal.trim} strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="95" cy="149" r="3" fill={pal.trim} />
        <circle cx="125" cy="149" r="3" fill={pal.trim} />

        {/* Feet + Cute Paw Pads */}
        <ellipse cx="83" cy="190" rx="16" ry="10" fill="#2A2833" />
        <ellipse cx="137" cy="190" rx="16" ry="10" fill="#2A2833" />
        <ellipse cx="83" cy="191" rx="8" ry="4.5" fill="#FFB8C6" opacity="0.7" />
        <ellipse cx="137" cy="191" rx="8" ry="4.5" fill="#FFB8C6" opacity="0.7" />

        {/* Arms */}
        <motion.ellipse
          cx="55"
          cy="149"
          rx="14"
          ry="22"
          transform="rotate(22 55 149)"
          fill={pal.dark}
          animate={
            isCelebrate
              ? { rotate: [-20, -48, -20] }
              : { rotate: [22, 14, 22] }
          }
          transition={{ duration: 0.65, repeat: Infinity }}
        />
        <motion.ellipse
          cx="165"
          cy="149"
          rx="14"
          ry="22"
          transform="rotate(-22 165 149)"
          fill={pal.dark}
          animate={
            isCelebrate
              ? { rotate: [20, 48, 20] }
              : { rotate: [-22, -14, -22] }
          }
          transition={{ duration: 0.65, repeat: Infinity }}
        />

        {/* Head */}
        <ellipse
          cx="110"
          cy="90"
          rx="52"
          ry="45"
          fill="url(#pandoFace)"
          stroke="#E5DDD0"
          strokeWidth="2.5"
        />

        {/* Eye Patches */}
        <ellipse cx="86" cy="88" rx="15" ry="18.5" transform="rotate(-14 86 88)" fill="#2A2833" />
        <ellipse cx="134" cy="88" rx="15" ry="18.5" transform="rotate(14 134 88)" fill="#2A2833" />

        {/* Eyebrows for expression */}
        {isThinking && (
          <>
            <path d="M74 66 Q86 62 96 68" stroke="#2A2833" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <path d="M124 64 Q134 59 144 64" stroke="#2A2833" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          </>
        )}

        {/* Eyes */}
        {isSleeping || blink ? (
          <>
            <path d="M78 88 Q86 94 94 88" stroke="#FFFDF9" strokeWidth="3.2" fill="none" strokeLinecap="round" />
            <path d="M126 88 Q134 94 142 88" stroke="#FFFDF9" strokeWidth="3.2" fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="87" cy="86" r="6" fill="#FFFFFF" />
            <circle cx="88.5" cy="87" r="3" fill="#1E1C24" />
            <circle cx="90" cy="84" r="2" fill="#FFFFFF" />
            <circle cx="133" cy="86" r="6" fill="#FFFFFF" />
            <circle cx="131.5" cy="87" r="3" fill="#1E1C24" />
            <circle cx="135" cy="84" r="2" fill="#FFFFFF" />
          </>
        )}

        {/* Rosy Cheeks */}
        <ellipse cx="69" cy="103" rx="10" ry="6" fill="url(#cheekBlush)" />
        <ellipse cx="151" cy="103" rx="10" ry="6" fill="url(#cheekBlush)" />

        {/* Nose & Mouth */}
        <ellipse cx="110" cy="99" rx="7" ry="4.5" fill="#2A2833" />
        <ellipse cx="108" cy="97.8" rx="2" ry="1" fill="#5D596B" />
        {isSad ? (
          <path d="M102 112 Q110 106 118 112" stroke="#2A2833" strokeWidth="2.8" fill="none" strokeLinecap="round" />
        ) : isEating ? (
          <circle cx="110" cy="110" r="5" fill="#FF6B4A" />
        ) : (
          <>
            <path d="M101 107 Q105.5 113 110 108 Q114.5 113 119 107" stroke="#2A2833" strokeWidth="2.6" fill="none" strokeLinecap="round" />
            {isCelebrate && (
              <path d="M106 110 Q110 117 114 110 Z" fill="#FF8DA1" />
            )}
          </>
        )}

        {/* Studying Book */}
        {isStudying && (
          <g transform="translate(75, 142)">
            <rect x="0" y="0" width="35" height="26" rx="4" fill="#FFFDF9" stroke="#7FA65A" strokeWidth="2.5" />
            <rect x="35" y="0" width="35" height="26" rx="4" fill="#FFFDF9" stroke="#7FA65A" strokeWidth="2.5" />
            <line x1="8" y1="8" x2="27" y2="8" stroke="#D1CBC0" strokeWidth="2" />
            <line x1="8" y1="15" x2="24" y2="15" stroke="#D1CBC0" strokeWidth="2" />
            <line x1="43" y1="8" x2="62" y2="8" stroke="#D1CBC0" strokeWidth="2" />
          </g>
        )}

        {/* Eating Bamboo */}
        {isEating && (
          <g transform="translate(134, 114) rotate(24)">
            <rect x="0" y="0" width="9" height="40" rx="4" fill="#7FA65A" />
            <line x1="0" y1="13" x2="9" y2="13" stroke="#A8C686" strokeWidth="2" />
            <line x1="0" y1="26" x2="9" y2="26" stroke="#A8C686" strokeWidth="2" />
          </g>
        )}

        {/* Thinking Magnifier */}
        {isThinking && (
          <g transform="translate(148, 124)">
            <circle cx="14" cy="14" r="12" fill="rgba(159,211,242,0.55)" stroke="#8B6CF0" strokeWidth="3.2" />
            <line x1="23" y1="23" x2="33" y2="33" stroke="#8B6CF0" strokeWidth="4.5" strokeLinecap="round" />
          </g>
        )}
      </motion.svg>
    </motion.div>
  );
}
