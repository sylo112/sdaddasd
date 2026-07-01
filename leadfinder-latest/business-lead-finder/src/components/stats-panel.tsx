"use client";

import React from "react";
import { motion } from "framer-motion";
import { Building2, Globe, Phone, Mail, TrendingUp, Star, BarChart3 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { cn, formatNumber } from "@/lib/utils";
import type { SearchStats } from "@/lib/types";
import { CATEGORY_OPTIONS } from "@/lib/filters";

interface Props { stats: SearchStats | null; query: string | null; }

export function StatsPanel({ stats, query }: Props) {
  if (!stats) return null;
  const items = [
    { label: "Analizadas", value: formatNumber(stats.totalAnalyzed), icon: Building2, c: "text-red-400" },
    { label: "Sin web", value: formatNumber(stats.withoutWebsite), icon: Globe, c: "text-red-400", d: `${stats.opportunityPercentage}%` },
    { label: "Con web", value: formatNumber(stats.withWebsite), icon: Globe, c: "text-red-400" },
    { label: "Email", value: formatNumber(stats.withEmail), icon: Mail, c: "text-blue-400" },
    { label: "Teléfono", value: formatNumber(stats.withPhone), icon: Phone, c: "text-amber-400" },
  ];
  return (
    <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, delay: 0.15 }} className="space-y-4">
      <Card className="glass border-white/[0.04]">
        <CardHeader className="pb-2"><CardTitle className="text-sm font-semibold flex items-center gap-2"><BarChart3 className="w-4 h-4 text-red-400" />Estadísticas</CardTitle>{query && <p className="text-xs text-muted-foreground">{query}</p>}</CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1">
            {items.map((it,i) => (
              <motion.div key={it.label} initial={{opacity:0,x:8}} animate={{opacity:1,x:0}} transition={{delay:.25+i*.04}}
                className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.03] transition-colors">
                <div className="flex items-center gap-2.5"><it.icon className={cn("w-4 h-4",it.c)} /><span className="text-sm text-muted-foreground">{it.label}</span></div>
                <div className="flex items-center gap-2"><span className="text-sm font-semibold font-mono">{it.value}</span>{it.d && <span className="text-xs text-red-400 font-medium">{it.d}</span>}</div>
              </motion.div>
            ))}
          </div>
          <Separator className="bg-white/[0.04]" />
          <div className="space-y-2"><div className="flex justify-between text-sm"><span className="text-muted-foreground flex items-center gap-1.5"><TrendingUp className="w-3.5 h-3.5" />Oportunidades</span><span className="font-semibold font-mono">{stats.opportunityPercentage}%</span></div>
            <Progress value={stats.opportunityPercentage} indicatorColor={stats.opportunityPercentage>=50?"bg-red-600":stats.opportunityPercentage>=25?"bg-amber-500":"bg-red-500"} /></div>
          <div className="space-y-2"><div className="flex justify-between text-sm"><span className="text-muted-foreground">Lead Score medio</span><span className="font-semibold font-mono">{stats.averageLeadScore}/100</span></div>
            <Progress value={stats.averageLeadScore} indicatorColor={stats.averageLeadScore>=60?"bg-red-600":stats.averageLeadScore>=35?"bg-amber-500":"bg-red-500"} /></div>
          {stats.averageRating > 0 && <div className="flex justify-between text-sm"><span className="text-muted-foreground flex items-center gap-1.5"><Star className="w-3.5 h-3.5 text-amber-400" />Valoración</span><span className="font-semibold font-mono flex items-center gap-1">{stats.averageRating}<Star className="w-3 h-3 fill-amber-400 text-amber-400" /></span></div>}
          {stats.categoryBreakdown.length > 0 && <><Separator className="bg-white/[0.04]" /><div className="space-y-2"><span className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">Categorías</span>
            {stats.categoryBreakdown.sort((a,b)=>b.count-a.count).slice(0,8).map(item => {const o=CATEGORY_OPTIONS.find(x=>x.value===item.category); return <div key={item.category} className="flex justify-between text-sm"><span className="text-muted-foreground">{o?.icon} {o?.label}</span><span className="font-mono font-medium">{item.count}</span></div>;})}</div></>}
        </CardContent>
      </Card>
    </motion.div>
  );
}
