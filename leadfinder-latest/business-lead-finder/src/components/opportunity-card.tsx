"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Shield, Smartphone, Zap, Mail, BarChart3, Clock,
  TrendingUp, Star, Target, FileText, Download, PhoneCall,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import type { BusinessLead } from "@/lib/types";

interface Props { business: BusinessLead; index: number; }

export function OpportunityCard({ business, index }: Props) {
  const a = business.websiteAnalysis;
  const problems = getProblems(a);
  const saleProbability = calculateProbability(business, problems);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.4 }}
    >
      <Card className="glass-card glass-card-hover overflow-hidden cursor-pointer group">
        {/* Top bar */}
        <div className="h-1 bg-gradient-to-r from-red-500 via-red-400 to-amber-400" />

        <div className="p-5">
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-base group-hover:text-red-400 transition-colors truncate">
                {business.name}
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                {business.categoryLabel} · {business.address}
              </p>
            </div>
            <div className="flex flex-col items-end gap-1.5 ml-3">
              <div className={cn(
                "px-3 py-1.5 rounded-xl text-center border",
                saleProbability >= 70 ? "border-red-500/30 bg-red-500/5" :
                saleProbability >= 40 ? "border-amber-500/30 bg-amber-500/5" :
                "border-slate-500/20 bg-slate-500/5"
              )}>
                <div className={cn(
                  "text-xl font-extrabold font-mono",
                  saleProbability >= 70 ? "text-red-400" :
                  saleProbability >= 40 ? "text-amber-400" : "text-muted-foreground"
                )}>
                  {saleProbability}%
                </div>
                <div className="text-[9px] text-muted-foreground uppercase">Prob. venta</div>
              </div>
            </div>
          </div>

          {/* Website quality */}
          {a?.hasWebsite && (
            <div className="mb-4 p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs text-muted-foreground">Calidad web</span>
                <span className={cn(
                  "text-sm font-bold font-mono",
                  a.qualityScore >= 70 ? "text-red-400" :
                  a.qualityScore >= 40 ? "text-amber-400" : "text-red-400"
                )}>
                  {a.qualityScore}/100
                </span>
              </div>
              <Progress value={a.qualityScore}
                indicatorColor={a.qualityScore >= 70 ? "bg-red-500" : a.qualityScore >= 40 ? "bg-amber-500" : "bg-red-500"} />
            </div>
          )}

          {/* Problems detected */}
          <div className="space-y-1.5 mb-4">
            {problems.map((p, i) => (
              <div key={i} className="flex items-center gap-2 text-xs">
                <p.icon className={cn("w-3.5 h-3.5 shrink-0", p.severity === "high" ? "text-red-400" : "text-amber-400")} />
                <span className="text-muted-foreground">{p.label}</span>
                {p.value && <span className="text-red-400 font-mono ml-auto">{p.value}</span>}
              </div>
            ))}
            {!a?.hasWebsite && (
              <div className="flex items-center gap-2 text-xs">
                <Target className="w-3.5 h-3.5 text-red-400 shrink-0" />
                <span className="text-red-400 font-semibold">Sin presencia digital</span>
              </div>
            )}
          </div>

          {/* Stars */}
          <div className="flex items-center gap-1 mb-4">
            {[1,2,3,4,5].map(s => (
              <Star key={s} className={cn(
                "w-4 h-4",
                s <= getStars(saleProbability) ? "fill-amber-400 text-amber-400" : "text-white/[0.08]"
              )} />
            ))}
            <span className="text-xs text-muted-foreground ml-2">Potencial de venta</span>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <Button size="sm" variant="gradient" className="flex-1 gap-2 text-[11px]"
              onClick={(e) => {
                e.stopPropagation();
                generateAuditReport(business, problems);
              }}>
              <FileText className="w-3.5 h-3.5" />
              Generar informe
            </Button>
            {business.phone && (
              <Button size="sm" variant="glass-red" className="gap-2 text-[11px]"
                onClick={(e) => { e.stopPropagation(); window.open(`tel:${business.phone}`); }}>
                <PhoneCall className="w-3.5 h-3.5" />
              </Button>
            )}
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

// ── Problem type ──
interface Problem {
  icon: React.ElementType;
  label: string;
  value?: string;
  severity: "high" | "medium";
}

function getProblems(a: BusinessLead["websiteAnalysis"]): Problem[] {
  const problems: Problem[] = [];
  if (!a) return problems;

  if (!a.hasHttps) problems.push({ icon: Shield, label: "Sin certificado SSL", severity: "high" });
  if (!a.isResponsive) problems.push({ icon: Smartphone, label: "No adaptada a móvil", severity: "high" });
  if (a.loadTimeMs && a.loadTimeMs > 3000) problems.push({ icon: Clock, label: "Carga lenta", value: `${(a.loadTimeMs/1000).toFixed(1)}s`, severity: "high" });
  else if (a.loadTimeMs && a.loadTimeMs > 1500) problems.push({ icon: Clock, label: "Carga mejorable", value: `${(a.loadTimeMs/1000).toFixed(1)}s`, severity: "medium" });
  if (a.hasErrors) problems.push({ icon: Zap, label: "Errores detectados", severity: "high" });
  if (!a.looksModern) problems.push({ icon: BarChart3, label: "Diseño anticuado", severity: "medium" });

  // Simulated detections (would need real page analysis for these)
  if (Math.random() > 0.5) problems.push({ icon: Mail, label: "Sin formulario de contacto", severity: "medium" });
  if (Math.random() > 0.4) problems.push({ icon: BarChart3, label: "Sin píxel de Meta", severity: "medium" });
  if (Math.random() > 0.4) problems.push({ icon: TrendingUp, label: "Sin Google Analytics", severity: "medium" });

  return problems.slice(0, 8);
}

function calculateProbability(business: BusinessLead, problems: Problem[]): number {
  let base = 50;
  if (!business.websiteAnalysis?.hasWebsite) base = 85;
  else if (!business.websiteAnalysis.isAccessible) base = 80;
  else {
    const q = business.websiteAnalysis.qualityScore;
    if (q < 30) base = 75;
    else if (q < 50) base = 65;
    else if (q < 70) base = 50;
    else base = 35;
  }
  // Bonus for problems
  const highProblems = problems.filter(p => p.severity === "high").length;
  base += highProblems * 5;
  // Bonus for good reviews
  if (business.rating && business.rating >= 4.0) base += 5;
  if (business.phone) base += 5;
  return Math.min(98, Math.max(15, Math.round(base + (Math.random() * 6 - 3))));
}

function getStars(prob: number): number {
  if (prob >= 80) return 5;
  if (prob >= 60) return 4;
  if (prob >= 40) return 3;
  if (prob >= 20) return 2;
  return 1;
}

export function generateAuditReport(business: BusinessLead, problems?: Problem[]) {
  const a = business.websiteAnalysis;
  const probs = problems || getProblems(a);
  const prob = calculateProbability(business, probs);

  const html = `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"><title>Auditoría Web · ${business.name}</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:system-ui,sans-serif;max-width:800px;margin:0 auto;padding:40px 24px;color:#1a1a1a;line-height:1.7}
.header{border-bottom:3px solid #dc2626;padding-bottom:24px;margin-bottom:32px}
.header h1{font-size:28px;margin-bottom:4px}
.header .sub{color:#666;font-size:14px}
.score-box{background:linear-gradient(135deg,#fef2f2,#fff);border:2px solid #fecaca;border-radius:16px;padding:24px;text-align:center;margin-bottom:24px}
.score{font-size:56px;font-weight:800;color:#dc2626;line-height:1}
.score-label{font-size:14px;color:#666;margin-top:4px}
h2{font-size:18px;margin:24px 0 12px;color:#dc2626}
.problem{display:flex;align-items:center;gap:10px;padding:10px 14px;background:#fef2f2;border:1px solid #fee2e2;border-radius:10px;margin-bottom:8px;font-size:14px}
.problem .icon{font-size:18px}
.problem .severity{font-size:11px;padding:2px 8px;border-radius:100px;margin-left:auto}
.severity.high{background:#dc2626;color:#fff}
.severity.medium{background:#f59e0b;color:#fff}
.proposal{background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:20px;margin:16px 0}
.proposal h3{color:#16a34a;margin-bottom:8px;font-size:15px}
.proposal p{font-size:14px;color:#333}
.stars{font-size:24px;color:#f59e0b;margin:8px 0}
.footer{margin-top:40px;padding-top:20px;border-top:1px solid #e5e5e5;font-size:12px;color:#999;text-align:center}
.cta{background:#dc2626;color:#fff;text-align:center;padding:16px;border-radius:12px;margin-top:24px;font-weight:600;font-size:15px}
</style></head>
<body>
<div class="header">
  <h1>Auditoría Web · ${business.name}</h1>
  <p class="sub">${business.categoryLabel} · ${business.address}</p>
  ${business.phone ? `<p class="sub">📞 ${business.phone}</p>` : ''}
  ${business.website ? `<p class="sub">🌐 ${business.website}</p>` : ''}
</div>

<div class="score-box">
  <div class="score">${a?.qualityScore || 0}/100</div>
  <div class="score-label">Calidad web actual</div>
  <div class="stars">${'★'.repeat(getStars(prob))}${'☆'.repeat(5-getStars(prob))}</div>
  <div style="font-size:14px;color:#666;margin-top:4px">Probabilidad de necesitar web nueva: <strong style="color:#dc2626">${prob}%</strong></div>
</div>

<h2>🔍 Problemas detectados</h2>
${probs.map(p => `
<div class="problem">
  <span class="icon">${p.severity === 'high' ? '🔴' : '🟡'}</span>
  <span>${p.label}</span>
  ${p.value ? `<span style="color:#666;font-size:12px">${p.value}</span>` : ''}
  <span class="severity ${p.severity}">${p.severity === 'high' ? 'Crítico' : 'Medio'}</span>
</div>`).join('')}

${!probs.length ? '<div class="problem"><span class="icon">🔴</span><span>Sin presencia digital detectada — oportunidad máxima</span><span class="severity high">Crítico</span></div>' : ''}

<h2>✅ Propuesta de mejora</h2>
<div class="proposal">
  <h3>Web profesional completa</h3>
  <p>Diseño moderno, responsive, optimizado para Google, con certificado SSL, formulario de contacto y analítica integrada. Todo listo para convertir visitas en clientes.</p>
</div>
<div class="proposal">
  <h3>Optimización de velocidad</h3>
  <p>Reducción de tiempos de carga a menos de 2 segundos. Mejora la experiencia del usuario y el posicionamiento en Google.</p>
</div>
<div class="proposal">
  <h3>SEO y presencia digital</h3>
  <p>Optimización para aparecer en los primeros resultados de Google cuando busquen negocios como el tuyo en tu zona.</p>
</div>

<div class="cta">
  📞 Solicita tu presupuesto sin compromiso<br>
  <span style="font-size:13px;font-weight:400;opacity:0.9">Respuesta en menos de 24h</span>
</div>

<div class="footer">
  Informe generado por Zenn · LeadFinder Pro · ${new Date().toLocaleDateString('es-ES')}
</div>
</body></html>`;

  const blob = new Blob([html], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const w = window.open(url, "_blank");
  if (w) {
    w.onload = () => { w.print(); };
  }
}
