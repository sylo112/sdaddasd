"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Coins, Zap, Crown, Sparkles } from "lucide-react";
import { useCredits } from "./credit-system";
import { cn } from "@/lib/utils";

export function CreditBadge() {
  const { credits, hasCredits, isLoading, resetCredits } = useCredits();

  if (isLoading) return null;

  const tierIcon =
    credits.tier === "agency" ? (
      <Crown className="w-3.5 h-3.5" />
    ) : credits.tier === "pro" ? (
      <Zap className="w-3.5 h-3.5" />
    ) : credits.tier === "starter" ? (
      <Sparkles className="w-3.5 h-3.5" />
    ) : (
      <Coins className="w-3.5 h-3.5" />
    );

  const pct = credits.total > 0 ? (credits.remaining / credits.total) * 100 : 0;

  return (
    <div className="flex items-center gap-2">
      <div
        className={cn(
          "flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all",
          !hasCredits
            ? "border-red-500/30 bg-red-500/10 text-red-400"
            : credits.tier === "agency"
              ? "border-amber-500/30 bg-amber-500/10 text-amber-400"
              : credits.tier === "pro"
                ? "border-red-500/20 bg-red-500/5 text-red-400"
                : credits.tier === "starter"
                  ? "border-sky-500/20 bg-sky-500/5 text-sky-400"
                  : "border-white/[0.08] bg-white/[0.02] text-muted-foreground"
        )}
      >
        {tierIcon}
        <span>{credits.remaining}</span>
        <span className="text-[10px] opacity-60">/ {credits.total}</span>
      </div>

      {/* Low credit warning */}
      <AnimatePresence>
        {hasCredits && credits.remaining <= 3 && credits.tier === "free" && (
          <motion.span
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            className="text-[10px] text-amber-400 flex items-center gap-1"
          >
            <Sparkles className="w-3 h-3" />
            ¡Quedan pocos!
          </motion.span>
        )}
      </AnimatePresence>

      {/* No credits */}
      <AnimatePresence>
        {!hasCredits && (
          <div className="flex items-center gap-2">
          <motion.button
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={(e) => { e.preventDefault(); resetCredits(); }}
            className="text-[10px] bg-amber-600/20 hover:bg-amber-600/30 text-amber-400 px-2.5 py-1 rounded-lg font-medium transition-colors border border-amber-500/20"
          >
            Recargar 10
          </motion.button>
          <motion.a
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            href="/checkout"
            target="_blank"
            className="text-[10px] bg-red-600 hover:bg-red-500 text-white px-2.5 py-1 rounded-lg font-medium transition-colors"
          >
            Subir plan →
          </motion.a>
          </div>
        )}
      </AnimatePresence>

      {/* Progress bar */}
      <div className="hidden sm:block w-16 h-1 rounded-full bg-white/[0.04] overflow-hidden">
        <motion.div
          className={cn(
            "h-full rounded-full",
            pct > 50 ? "bg-red-500" : pct > 20 ? "bg-amber-500" : "bg-red-400"
          )}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>
    </div>
  );
}
