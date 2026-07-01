"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, Lock, ArrowRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const TRIAL_HOURS = 6;
const STORAGE_KEY = "leadfinder_trial_start";

interface TrialState {
  started: number; // timestamp
  expires: number; // timestamp
}

function getTrial(): TrialState | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

function startTrial(): TrialState {
  const now = Date.now();
  const state: TrialState = {
    started: now,
    expires: now + TRIAL_HOURS * 3600 * 1000,
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  return state;
}

function isTrialExpired(trial: TrialState): boolean {
  return Date.now() > trial.expires;
}

function getTimeLeft(trial: TrialState): string {
  const left = trial.expires - Date.now();
  if (left <= 0) return "00:00:00";
  const h = Math.floor(left / 3600000);
  const m = Math.floor((left % 3600000) / 60000);
  const s = Math.floor((left % 60000) / 1000);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function TrialGate({ children }: { children: React.ReactNode }) {
  const [trial, setTrial] = useState<TrialState | null>(null);
  const [timeLeft, setTimeLeft] = useState("");
  const [expired, setExpired] = useState(false);
  const [bannerOpen, setBannerOpen] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    let t = getTrial();
    if (!t) {
      t = startTrial();
    }
    setTrial(t);

    if (isTrialExpired(t)) {
      setExpired(true);
      setTimeLeft("00:00:00");
      return;
    }

    setTimeLeft(getTimeLeft(t));

    const interval = setInterval(() => {
      const fresh = getTrial();
      if (!fresh || isTrialExpired(fresh)) {
        setExpired(true);
        setTimeLeft("00:00:00");
        clearInterval(interval);
        return;
      }
      setTimeLeft(getTimeLeft(fresh));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  if (!mounted) return null;

  if (expired) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="max-w-md w-full text-center"
        >
          <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
            <Lock className="w-10 h-10 text-red-400" />
          </div>
          <h2 className="text-2xl font-bold mb-3">Tu prueba gratuita ha terminado</h2>
          <p className="text-muted-foreground mb-8">
            Has disfrutado de 6 horas de acceso completo a LeadFinder Pro. 
            Para seguir consiguiendo clientes, elige tu plan. Se requiere tarjeta.
          </p>
          <div className="flex flex-col gap-3">
            <a href="/checkout">
              <Button variant="premium" size="xl" className="w-full text-base">
                Ver planes desde 9€/mes <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </a>
            <button
              onClick={() => {
                localStorage.removeItem(STORAGE_KEY);
                window.location.reload();
              }}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Probar con otra cuenta
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <>
      {/* Trial countdown banner */}
      <AnimatePresence>
        {bannerOpen && trial && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-gradient-to-r from-red-600/10 via-red-500/5 to-transparent border-b border-red-500/10 overflow-hidden"
          >
            <div className="container max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-between">
              <div className="flex items-center gap-3 text-sm">
                <span className="flex items-center gap-1.5 text-red-400 font-semibold">
                  <Clock className="w-4 h-4" />
                  Prueba gratuita
                </span>
                <span className="font-mono text-red-400 font-bold tabular-nums text-base">
                  {timeLeft}
                </span>
                <span className="text-muted-foreground text-xs hidden sm:inline">
                  restantes · Se requiere tarjeta al finalizar
                </span>
              </div>
              <div className="flex items-center gap-3">
                <a href="/checkout" className="text-xs text-muted-foreground hover:text-red-400 transition-colors hidden sm:inline">
                  Ver planes
                </a>
                <button
                  onClick={() => setBannerOpen(false)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {children}
    </>
  );
}
