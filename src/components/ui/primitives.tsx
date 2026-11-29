"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";

export function Card({
  children,
  className,
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  if (onClick) {
    return (
      <motion.div
        onClick={onClick}
        whileHover={{ y: -2, scale: 1.008 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: "spring", stiffness: 520, damping: 28 }}
        className={cn("nest-card p-5 cursor-pointer", className)}
      >
        {children}
      </motion.div>
    );
  }
  return <div className={cn("nest-card p-5", className)}>{children}</div>;
}

export function StatTile({
  label,
  value,
  sub,
  icon,
  className,
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon?: React.ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("p-4 flex flex-col justify-between gap-1", className)}>
      <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-muted)]">
        <span>{label}</span>
        {icon}
      </div>
      <div className="font-display text-2xl font-bold text-[var(--text)]">{value}</div>
      {sub && <div className="text-xs text-[var(--text-muted)]">{sub}</div>}
    </Card>
  );
}

export function ProgressBar({
  value,
  max = 100,
  color = "var(--sage)",
  height = "h-2.5",
  className,
}: {
  value: number;
  max?: number;
  color?: string;
  height?: string;
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div
      className={cn("w-full rounded-full bg-black/5 dark:bg-white/10 overflow-hidden", height, className)}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemax={max}
    >
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{ width: `${pct}%`, backgroundColor: color }}
      />
    </div>
  );
}

export function Chip({
  children,
  active,
  onClick,
  className,
}: {
  children: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer",
        active
          ? "bg-[var(--primary)] text-white shadow-sm"
          : "bg-[var(--card)] border border-[var(--card-border)] text-[var(--text-muted)] hover:text-[var(--text)]",
        className
      )}
    >
      {children}
    </button>
  );
}

export function Tabs<T extends string>({
  items,
  value,
  onChange,
  className,
}: {
  items: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "inline-flex p-1 rounded-full bg-black/5 dark:bg-white/10 gap-1",
        className
      )}
    >
      {items.map((it) => (
        <button
          key={it.value}
          type="button"
          onClick={() => onChange(it.value)}
          className={cn(
            "px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer",
            value === it.value
              ? "bg-[var(--card)] text-[var(--text)] shadow-sm"
              : "text-[var(--text-muted)] hover:text-[var(--text)]"
          )}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  className,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className={cn("nest-card w-full max-w-md p-6 relative animate-in fade-in zoom-in-95", className)}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 rounded-full p-1.5 text-[var(--text-muted)] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
        {title && <h2 className="font-display text-xl font-bold mb-4 pr-8">{title}</h2>}
        {children}
      </div>
    </div>
  );
}

export function Button({
  children,
  variant = "primary",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "soft" | "ghost";
}) {
  const styles = {
    primary: "bg-[var(--primary)] text-white hover:opacity-95 shadow-sm",
    secondary: "bg-[var(--sage)] text-white hover:opacity-95 shadow-sm",
    soft: "bg-[var(--primary-soft)] text-[var(--primary)] hover:opacity-90",
    ghost: "bg-transparent text-[var(--text-muted)] hover:bg-black/5 dark:hover:bg-white/10",
  };
  return (
    <button
      {...props}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-transform duration-100 active:scale-95 hover:-translate-y-0.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0",
        styles[variant],
        className
      )}
    >
      {children}
    </button>
  );
}
