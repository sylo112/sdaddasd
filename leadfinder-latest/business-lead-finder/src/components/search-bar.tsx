"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Search, MapPin, Building2, Globe, Hash, Loader2, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { SearchParams } from "@/lib/types";

type LocationType = "city" | "postal" | "province" | "country";

const OPTIONS: { value: LocationType; label: string; icon: React.ReactNode }[] = [
  { value: "city", label: "Ciudad", icon: <Building2 className="w-4 h-4" /> },
  { value: "postal", label: "CP", icon: <Hash className="w-4 h-4" /> },
  { value: "province", label: "Provincia", icon: <MapPin className="w-4 h-4" /> },
  { value: "country", label: "País", icon: <Globe className="w-4 h-4" /> },
];

interface Props { onSearch: (p: SearchParams) => void; isLoading: boolean; }

export function SearchBar({ onSearch, isLoading }: Props) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState<LocationType>("city");

  const submit = (e: React.FormEvent) => { e.preventDefault(); if (query.trim()) onSearch({ query: query.trim(), locationType: type }); };

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="w-full max-w-2xl mx-auto">
      <form onSubmit={submit} className="space-y-4">
        <div className="flex gap-1 p-1 glass rounded-2xl">
          {OPTIONS.map((o) => (
            <button key={o.value} type="button" onClick={() => setType(o.value)}
              className={cn("flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-300",
                type === o.value ? "bg-white/[0.08] text-red-400 border border-red-600/20 shadow-sm" : "text-muted-foreground hover:text-foreground")}>
              {o.icon}<span className="hidden sm:inline">{o.label}</span>
            </button>
          ))}
        </div>
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground z-10" />
            <Input placeholder='Ej: "Madrid", "Barcelona", "Valencia"...' value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="relative pl-12 h-14 text-base glass border-white/[0.06] focus:border-red-600/20 z-10 rounded-2xl" disabled={isLoading} />
          </div>
          <Button type="submit" size="xl" variant="premium" disabled={isLoading || !query.trim()} className="min-w-[190px] font-semibold tracking-tight">
            {isLoading ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Escaneando…</> : <><TrendingUp className="w-5 h-5 mr-2" /> Buscar empresas</>}
          </Button>
        </div>
        <div className="flex flex-wrap gap-2 justify-center">
          {["Madrid","Barcelona","Valencia","Sevilla","Bilbao","Málaga"].map(c => (
            <button key={c} type="button" onClick={() => { setQuery(c); setType("city"); }}
              className="px-3.5 py-1.5 text-xs font-medium rounded-full border border-white/[0.06] text-muted-foreground hover:text-red-400 hover:border-red-600/20 hover:bg-red-600/5 transition-all duration-300">{c}</button>
          ))}
        </div>
      </form>
    </motion.div>
  );
}
