"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function SpeechBubble({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const [displayed, setDisplayed] = useState(text);

  useEffect(() => {
    setDisplayed("");
    let i = 0;
    const id = setInterval(() => {
      i += 2;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) clearInterval(id);
    }, 12);
    return () => clearInterval(id);
  }, [text]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94, y: 4 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.16 }}
      onClick={() => setDisplayed(text)}
      className={cn(
        "relative rounded-2xl bg-[var(--card)] border border-[var(--card-border)] px-4 py-3 text-sm font-semibold text-[var(--text)] shadow-sm max-w-xs cursor-pointer",
        className
      )}
    >
      <span>{displayed}</span>
    </motion.div>
  );
}
