"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Filter, Globe, Phone, Mail, Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { FilterState, BusinessCategory } from "@/lib/types";
import { CATEGORY_OPTIONS } from "@/lib/filters";

interface Props { filters: FilterState; onChange: (f: FilterState) => void; totalResults: number; filteredCount: number; }

export function FilterBar({ filters, onChange, totalResults, filteredCount }: Props) {
  const active = filters.onlyWithoutWebsite || filters.onlyWithWebsite || filters.categories.length > 0 || filters.onlyWithEmail || filters.onlyWithPhone || filters.minRating !== null;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Filter className="w-4 h-4 text-red-400" />
        <Button variant={filters.onlyWithoutWebsite ? "glass-red" : "outline"} size="sm" onClick={() => onChange({...filters, onlyWithoutWebsite: !filters.onlyWithoutWebsite, onlyWithWebsite: false})} className="gap-1.5 text-[11px]"><Globe className="w-3.5 h-3.5" />Sin web</Button>
        <Button variant={filters.onlyWithWebsite ? "glass" : "outline"} size="sm" onClick={() => onChange({...filters, onlyWithWebsite: !filters.onlyWithWebsite, onlyWithoutWebsite: false})} className="gap-1.5 text-[11px]"><Globe className="w-3.5 h-3.5" />Con web</Button>
        <Separator orientation="vertical" className="h-6 bg-white/[0.04]" />
        <Button variant={filters.onlyWithPhone ? "glass-amber" : "outline"} size="sm" onClick={() => onChange({...filters, onlyWithPhone: !filters.onlyWithPhone})} className="gap-1.5 text-[11px]"><Phone className="w-3.5 h-3.5" />Teléfono</Button>
        <Button variant={filters.onlyWithEmail ? "glass" : "outline"} size="sm" onClick={() => onChange({...filters, onlyWithEmail: !filters.onlyWithEmail})} className="gap-1.5 text-[11px]"><Mail className="w-3.5 h-3.5" />Email</Button>
        <Separator orientation="vertical" className="h-6 bg-white/[0.04]" />
        <div className="flex items-center gap-1.5"><Star className="w-3.5 h-3.5 text-amber-400" />{[3,3.5,4,4.5].map(r => <Badge key={r} variant={filters.minRating===r?"default":"outline"} className="cursor-pointer text-[11px]" onClick={() => onChange({...filters, minRating: filters.minRating===r?null:r})}>≥{r}★</Badge>)}</div>
        <AnimatePresence>{active && <motion.div initial={{opacity:0,scale:.9}} animate={{opacity:1,scale:1}} exit={{opacity:0,scale:.9}}><Button variant="ghost" size="sm" onClick={() => onChange({onlyWithoutWebsite:false,onlyWithWebsite:false,categories:[],onlyWithEmail:false,onlyWithPhone:false,minRating:null,minLeadScore:null})} className="gap-1 text-muted-foreground hover:text-foreground text-[11px]"><X className="w-3.5 h-3.5" />Limpiar</Button></motion.div>}</AnimatePresence>
        <span className="ml-auto text-xs text-muted-foreground font-mono">{filteredCount}/{totalResults}</span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {CATEGORY_OPTIONS.map(cat => <Badge key={cat.value} variant={filters.categories.includes(cat.value)?"glass":"outline"} className={cn("cursor-pointer transition-all", !filters.categories.includes(cat.value)&&"hover:border-red-600/20 hover:text-red-400")} onClick={() => {const n=filters.categories.includes(cat.value)?filters.categories.filter(x=>x!==cat.value):[...filters.categories,cat.value]; onChange({...filters,categories:n});}}>{cat.icon} {cat.label}</Badge>)}
      </div>
    </div>
  );
}
