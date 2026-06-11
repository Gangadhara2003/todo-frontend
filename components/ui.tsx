"use client";
import { motion } from "framer-motion";
import React from "react";

export function GlassCard({
  children,
  className = "",
  delay = 0,
  strong = false,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  strong?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay }}
      className={`${strong ? "glass-strong" : "glass"} rounded-3xl ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function ActionButton({
  children,
  onClick,
  type = "button",
  disabled,
  icon,
  className = "",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  icon?: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`btn-action disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      <span>{children}</span>
      <span className="icon">{icon ?? <ArrowIcon />}</span>
    </button>
  );
}

export function GlassStat({
  metric,
  label,
  accent = false,
  delay = 0,
}: {
  metric: React.ReactNode;
  label: string;
  accent?: boolean;
  delay?: number;
}) {
  return (
    <GlassCard delay={delay} className="px-5 py-4 min-w-[110px]">
      <div className={`text-3xl heading ${accent ? "text-emerald-400" : "text-white"}`}>{metric}</div>
      <div className="text-sm text-white/60 mt-1">{label}</div>
    </GlassCard>
  );
}

export function Label({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`label text-emerald-400 ${className}`}>{children}</div>;
}

export function ArrowIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function DifficultyBadge({ d }: { d: string }) {
  const map: Record<string, string> = {
    Easy: "text-emerald-400 border-emerald-400/30 bg-emerald-400/10",
    Medium: "text-amber-400 border-amber-400/30 bg-amber-400/10",
    Hard: "text-red-400 border-red-400/30 bg-red-400/10",
  };
  return (
    <span className={`text-xs px-2.5 py-1 rounded-full border ${map[d] || map.Easy}`}>{d}</span>
  );
}
