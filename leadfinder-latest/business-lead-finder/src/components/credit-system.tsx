"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";

interface CreditState {
  remaining: number;
  total: number;
  used: number;
  tier: "free" | "starter" | "pro" | "agency";
  lastResetDate: string | null;
}

interface CreditContextType {
  credits: CreditState;
  consumeCredits: (amount?: number) => boolean;
  hasCredits: boolean;
  isLoading: boolean;
  resetCredits: () => void;
  setTier: (tier: "free" | "starter" | "pro" | "agency") => void;
  addCredits: (amount: number) => void;
}

const CREDITS_KEY = "leadfinder_credits";
const CREDIT_LIMITS: Record<string, number> = {
  free: 10,
  starter: 50,
  pro: 500,
  agency: 5000,
};

function getToday(): string {
  return new Date().toISOString().split("T")[0];
}

function loadCredits(): CreditState {
  try {
    const raw = localStorage.getItem(CREDITS_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const today = getToday();
    if (parsed.lastResetDate !== today) {
      const tier = parsed.tier || "free";
      return { remaining: CREDIT_LIMITS[tier] || 10, total: CREDIT_LIMITS[tier] || 10, used: 0, tier, lastResetDate: today };
    }
    return {
      remaining: parsed.remaining ?? 10, total: parsed.total ?? 10, used: parsed.used ?? 0,
      tier: parsed.tier || "free", lastResetDate: parsed.lastResetDate || today,
    };
  } catch { return defaultState(); }
}

function defaultState(): CreditState {
  return { remaining: 10, total: 10, used: 0, tier: "free", lastResetDate: getToday() };
}

function saveCredits(state: CreditState) {
  try { localStorage.setItem(CREDITS_KEY, JSON.stringify(state)); } catch {}
}

const CreditContext = createContext<CreditContextType>({
  credits: defaultState(), consumeCredits: () => false, hasCredits: true,
  isLoading: true, resetCredits: () => {}, setTier: () => {}, addCredits: () => {},
});

export function CreditProvider({ children }: { children: React.ReactNode }) {
  const [credits, setCredits] = useState<CreditState>(defaultState());
  const [isLoading, setIsLoading] = useState(true);
  const creditsRef = useRef<CreditState>(defaultState());
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const loaded = loadCredits();
    creditsRef.current = loaded;
    setCredits(loaded);
    setIsLoading(false);
  }, []);

  // Auto-reset on date change
  useEffect(() => {
    const interval = setInterval(() => {
      const today = getToday();
      if (creditsRef.current.lastResetDate !== today) {
        const limit = CREDIT_LIMITS[creditsRef.current.tier] || 10;
        const next = { remaining: limit, total: limit, used: 0, tier: creditsRef.current.tier, lastResetDate: today };
        creditsRef.current = next;
        saveCredits(next);
        setCredits(next);
      }
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  // Synchronous credit check + consume using ref — no async race
  const consumeCredits = useCallback((amount = 1): boolean => {
    const current = creditsRef.current;
    if (current.remaining < amount) return false;
    const next = { ...current, remaining: current.remaining - amount, used: current.used + amount };
    creditsRef.current = next;
    saveCredits(next);
    setCredits(next);
    return true;
  }, []);

  const resetCredits = useCallback(() => {
    const today = getToday();
    const limit = CREDIT_LIMITS[creditsRef.current.tier] || 10;
    const next = { remaining: limit, total: limit, used: 0, tier: creditsRef.current.tier, lastResetDate: today };
    creditsRef.current = next;
    saveCredits(next);
    setCredits(next);
  }, []);

  const setTier = useCallback((tier: "free" | "starter" | "pro" | "agency") => {
    const limit = CREDIT_LIMITS[tier] || 10;
    const today = getToday();
    const next = { remaining: limit, total: limit, used: 0, tier, lastResetDate: today };
    creditsRef.current = next;
    saveCredits(next);
    setCredits(next);
  }, []);

  const addCredits = useCallback((amount: number) => {
    const next = { ...creditsRef.current, remaining: creditsRef.current.remaining + amount, total: creditsRef.current.total + amount };
    creditsRef.current = next;
    saveCredits(next);
    setCredits(next);
  }, []);

  return (
    <CreditContext.Provider value={{ credits, consumeCredits, hasCredits: credits.remaining > 0, isLoading, resetCredits, setTier, addCredits }}>
      {children}
    </CreditContext.Provider>
  );
}

export function useCredits() { return useContext(CreditContext); }
export { CREDIT_LIMITS };
