"use client";

import React, { useState, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, ArrowDown, SlidersHorizontal, TrendingUp, X, Shield, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SearchBar } from "@/components/search-bar";
import { BusinessCard } from "@/components/business-card";
import { FilterBar } from "@/components/filter-bar";
import { StatsPanel } from "@/components/stats-panel";
import { ExportButton } from "@/components/export-button";
import { ResultsSkeleton } from "@/components/results-skeleton";
import { ChatBot } from "@/components/chatbot";
import { TrialGate } from "@/components/trial-gate";
import { CreditProvider } from "@/components/credit-system";
import { CreditBadge } from "@/components/credit-badge";
import { applyFilters, sortByOpportunity } from "@/lib/filters";
import { useCredits } from "@/components/credit-system";
import type { SearchParams, SearchResponse, FilterState } from "@/lib/types";

const D: FilterState = { onlyWithoutWebsite: false, onlyWithWebsite: false, categories: [], onlyWithEmail: false, onlyWithPhone: false, minRating: null, minLeadScore: null };

export default function Home() {
  const [r, setR] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [f, setF] = useState<FilterState>(D);
  const [side, setSide] = useState(true);
  const [opp, setOpp] = useState(false);

  const { consumeCredits, hasCredits, credits } = useCredits();

  const search = useCallback(async (p: SearchParams) => {
    if (!consumeCredits(1)) {
      setErr("Sin créditos hoy. Sube a Pro para búsquedas ilimitadas → /checkout");
      return;
    }
    setLoading(true); setErr(null); setR(null); setF(D); setOpp(false);
    try {
      const res = await fetch("/api/search", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(p) });
      const d = await res.json();
      if (!res.ok) { setErr(d.error || "Error"); return; }
      if (d.message) { setErr(d.message); return; }
      setR(d);
    } catch (e) { setErr(e instanceof Error ? e.message : "Error de conexión"); }
    finally { setLoading(false); }
  }, []);

  const displayed = useMemo(() => { if (!r) return []; let fl = applyFilters(r.businesses, f); if (opp) fl = sortByOpportunity(fl); return fl; }, [r, f, opp]);

  return (
    <CreditProvider>
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-white/[0.04] bg-background/80 backdrop-blur-2xl">
        <div className="container max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-600 to-rose-600 flex items-center justify-center shadow-lg shadow-red-600/10">
              <span className="text-white font-bold text-sm">Z</span>
            </div>
            <div className="flex items-center gap-4">
            <div><h1 className="font-bold text-sm tracking-tight">Zenn · LeadFinder</h1><p className="text-[10px] text-muted-foreground">Prospecting Engine · <a href="/checkout" className="hover:text-red-400 transition-colors">Planes</a></p></div>
            <CreditBadge />
            </div>
          </div>
          <div className="flex items-center gap-2">
            {r && <><ExportButton businesses={r.businesses} /><Button variant="glass" size="sm" onClick={() => setSide(!side)} className="gap-2 text-[11px]"><SlidersHorizontal className="w-4 h-4" />Stats</Button></>}
          </div>
        </div>
      </header>
    <TrialGate>
      <main className="container max-w-7xl mx-auto px-4 py-8">
        <section className="mb-10">
          <div className="text-center mb-8">
            <motion.div initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border-white/[0.06] text-red-400 text-xs mb-6">
              <Shield className="w-3.5 h-3.5" />Business Intelligence
            </motion.div>
            <motion.h2 initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:.05}} className="text-3xl sm:text-5xl font-bold tracking-tight mb-4">
              Encuentra empresas que <span className="gradient-text">necesitan web</span>
            </motion.h2>
            <motion.p initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{delay:.1}} className="text-muted-foreground text-lg max-w-xl mx-auto">
              Escanea cualquier ciudad, detecta oportunidades y prioriza leads con datos precisos
            </motion.p>
          </div>
          <SearchBar onSearch={search} isLoading={loading} />
        </section>
        <AnimatePresence>
          {r?.demo && <motion.div initial={{opacity:0,y:-6}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-6}} className="max-w-2xl mx-auto mb-6 px-4 py-2.5 rounded-xl bg-red-600/5 border border-red-600/10 text-red-400 text-xs text-center">🟢 Modo demo — Añade tu API key en .env.local para datos reales</motion.div>}
        </AnimatePresence>
        <AnimatePresence>
          {err && <motion.div initial={{opacity:0,y:-8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} className="max-w-2xl mx-auto mb-8 p-4 rounded-xl bg-red-500/5 border border-red-500/10 text-red-400 text-sm whitespace-pre-line"><div className="flex items-start gap-3"><X className="w-5 h-5 mt-0.5 shrink-0" /><span>{err}</span></div></motion.div>}
        </AnimatePresence>
        {loading && <div className="max-w-4xl mx-auto"><ResultsSkeleton /></div>}
        {r && !loading && (
          <div className="flex gap-6">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-3 mb-6">
                <FilterBar filters={f} onChange={setF} totalResults={r.businesses.length} filteredCount={displayed.length} />
                <Button variant={opp ? "gradient" : "glass-amber"} size="sm" onClick={() => setOpp(!opp)} className="gap-2 text-[11px]"><Sparkles className="w-4 h-4" />{opp ? "Priorizado" : "Oportunidades"}</Button>
              </div>
              {displayed.length === 0 ? (
                <motion.div initial={{opacity:0}} animate={{opacity:1}} className="text-center py-16"><p className="text-muted-foreground">Sin resultados con esos filtros</p></motion.div>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-4"><p className="text-sm text-muted-foreground"><span className="text-red-400 font-semibold">{displayed.length}</span> objetivos{opp && <span className="text-amber-400 ml-2">• Priorizados</span>}</p></div>
                  <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <AnimatePresence mode="popLayout">{displayed.map((b,i) => <BusinessCard key={b.id} business={b} index={i} />)}</AnimatePresence>
                  </motion.div>
                </>
              )}
            </div>
            <AnimatePresence>{side && r.stats && <motion.aside initial={{opacity:0,width:0}} animate={{opacity:1,width:300}} exit={{opacity:0,width:0}} className="hidden xl:block w-[300px] shrink-0"><div className="sticky top-24"><StatsPanel stats={r.stats} query={r.query} /></div></motion.aside>}</AnimatePresence>
          </div>
        )}
        {!r && !loading && !err && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} transition={{delay:.25}} className="text-center py-20">
            <motion.div animate={{y:[0,-4,0]}} transition={{repeat:Infinity,duration:3}} className="w-16 h-16 mx-auto mb-6 rounded-2xl glass flex items-center justify-center">
              <BarChart3 className="w-8 h-8 text-red-400/40" />
            </motion.div>
            <p className="text-muted-foreground text-lg font-medium">Listo para analizar</p>
            <p className="text-sm text-muted-foreground mt-1">Introduce una ciudad y pulsa Buscar empresas</p>
          </motion.div>
        )}
      </main>
      <footer className="border-t border-white/[0.04] mt-20"><div className="container max-w-7xl mx-auto px-4 py-6 text-center text-xs text-muted-foreground">Zenn · LeadFinder — Prospecting Engine</div></footer>
      <ChatBot />
    </TrialGate>
    </div>
    </CreditProvider>
  );
}
