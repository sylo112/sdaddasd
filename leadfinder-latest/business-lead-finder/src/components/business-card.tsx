"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  MapPin, Phone, Globe, Star, ExternalLink, Clock, Mail,
  ChevronDown, ChevronUp, MessageCircle, AlertTriangle,
  CheckCircle2, XCircle, Copy, MessageSquare, Check, Sparkles,
  Facebook, Instagram, Linkedin, Music2, X, Shield, Zap,
} from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { generateOutreachMessage, generateWhatsAppMessage } from "@/lib/message-generator";
import type { BusinessLead } from "@/lib/types";

interface Props { business: BusinessLead; index: number; }

export function BusinessCard({ business, index }: Props) {
  const [expanded, setExpanded] = useState(false);
  const a = business.websiteAnalysis;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.4, ease: [0.16,1,0.3,1] }} layout
    >
      <Card className={cn("glass-card glass-card-hover cursor-pointer overflow-hidden", expanded && "border-red-600/20")}
        onClick={() => setExpanded(!expanded)}>
        {business.leadScore >= 70 && <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-red-600/60 via-rose-600/40 to-transparent" />}
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <h3 className="font-semibold text-base truncate group-hover:text-red-400 transition-colors">{business.name}</h3>
                {business.openNow !== null && <Badge variant={business.openNow ? "success" : "secondary"} className="text-[10px]">{business.openNow ? "Abierto" : "Cerrado"}</Badge>}
              </div>
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <Badge variant="outline" className="text-[11px]">{business.categoryLabel}</Badge>
                {business.rating && <span className="flex items-center gap-1"><Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /><span className="text-amber-400 font-medium">{business.rating}</span><span className="text-xs">({business.reviewCount})</span></span>}
              </div>
            </div>
            <ScoreBadge score={business.leadScore} />
          </div>
        </CardHeader>
        <CardContent className="pb-4 space-y-3">
          <div className="flex items-start gap-2 text-sm text-muted-foreground"><MapPin className="w-4 h-4 mt-0.5 shrink-0" /><span className="line-clamp-2">{business.address}</span></div>
          <div className="flex flex-wrap gap-3">
            {business.phone && <a href={`tel:${business.phone}`} onClick={e => e.stopPropagation()} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-red-400 transition-colors"><Phone className="w-3.5 h-3.5" />{business.phone}</a>}
            {business.website && <a href={business.website} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()} className="flex items-center gap-1.5 text-sm text-red-400 hover:underline transition-colors"><Globe className="w-3.5 h-3.5" />Web</a>}
          </div>
          <WebStatus a={a} />
          {expanded && <ExpandedDetails business={business} a={a} />}
          <div className="flex items-center justify-between pt-1">
            <a href={business.mapsUrl} target="_blank" rel="noopener noreferrer" onClick={e => e.stopPropagation()} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-red-400 transition-colors"><ExternalLink className="w-3 h-3" />Google Maps</a>
            <button className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">{expanded ? <><>Colapsar</><ChevronUp className="w-3.5 h-3.5" /></> : <><>Detalles</><ChevronDown className="w-3.5 h-3.5" /></>}</button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function ScoreBadge({ score }: { score: number }) {
  const c = score >= 70 ? "border-red-600/20 bg-red-600/5" : score >= 40 ? "border-amber-500/20 bg-amber-500/5" : "border-red-500/20 bg-red-500/5";
  const t = score >= 70 ? "text-red-400" : score >= 40 ? "text-amber-400" : "text-red-400";
  return <div className={cn("flex flex-col items-center justify-center rounded-xl px-3 py-2 min-w-[56px] border", c)}>
    <span className={cn("text-lg font-bold tabular-nums font-mono", t)}>{score}</span>
    <span className="text-[9px] text-muted-foreground uppercase tracking-wider mt-0.5">Lead</span>
  </div>;
}

function WebStatus({ a }: { a: BusinessLead["websiteAnalysis"] }) {
  if (!a) return <div className="flex items-center gap-2 text-sm"><div className="w-2 h-2 rounded-full bg-muted-foreground/30 animate-pulse" /><span className="text-muted-foreground">Escaneando…</span></div>;
  if (!a.hasWebsite) return <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-red-500/10 border border-red-500/20"><XCircle className="w-3.5 h-3.5 text-red-400" /><span className="text-xs font-medium text-red-400">Sin página web</span></div>;
  if (!a.isAccessible) return <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20"><AlertTriangle className="w-3.5 h-3.5 text-amber-400" /><span className="text-xs font-medium text-amber-400">Web no accesible</span></div>;
  const sc = a.qualityScore >= 80 ? "text-red-400" : a.qualityScore >= 50 ? "text-amber-400" : "text-red-400";
  return <div className="flex items-center gap-2"><div className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-red-600/10 border border-red-600/20"><CheckCircle2 className="w-3.5 h-3.5 text-red-400" /><span className="text-xs font-medium text-red-400">Web encontrada</span></div><span className={cn("text-xs font-mono", sc)}>{a.qualityScore}/100</span></div>;
}

function ExpandedDetails({ business, a }: { business: BusinessLead; a: BusinessLead["websiteAnalysis"] }) {
  return (
    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="space-y-4 pt-2">
      <Separator className="bg-white/[0.04]" />
      {a?.hasWebsite && a.checks.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5"><Shield className="w-3 h-3" />Análisis del sitio</h4>
          <div className="grid grid-cols-2 gap-2">
            {a.checks.map(c => (
              <div key={c.label} className={cn("flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs", c.passed ? "bg-red-600/5 border border-red-600/10" : "bg-red-500/5 border border-red-500/10")}>
                {c.passed ? <CheckCircle2 className="w-3 h-3 text-red-400 shrink-0" /> : <XCircle className="w-3 h-3 text-red-400 shrink-0" />}
                <div><span className={cn("font-medium", c.passed ? "text-red-400" : "text-red-400")}>{c.label}</span><span className="text-muted-foreground ml-1">— {c.detail}</span></div>
              </div>
            ))}
          </div>
          <div className="space-y-1"><div className="flex justify-between text-xs"><span className="text-muted-foreground">Calidad web</span><span className="font-mono font-medium">{a.qualityScore}/100</span></div>
            <Progress value={a.qualityScore} indicatorColor={a.qualityScore >= 80 ? "bg-red-600" : a.qualityScore >= 50 ? "bg-amber-500" : "bg-red-500"} /></div>
        </div>
      )}
      <div className="space-y-2">
        <h4 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Contacto</h4>
        <div className="flex flex-wrap gap-2">
          {business.contactInfo.phone && <ContactChip href={`tel:${business.contactInfo.phone}`} icon={<Phone className="w-3 h-3" />} label="Teléfono" />}
          {business.contactInfo.website && <ContactChip href={business.contactInfo.website} icon={<Globe className="w-3 h-3" />} label="Web" external />}
          {business.contactInfo.whatsapp && <ContactChip href={business.contactInfo.whatsapp} icon={<MessageCircle className="w-3 h-3" />} label="WhatsApp" external />}
          {business.email && <ContactChip href={`mailto:${business.email}`} icon={<Mail className="w-3 h-3" />} label="Email" />}
          {business.contactInfo.facebook && <ContactChip href={business.contactInfo.facebook} icon={<Facebook className="w-3 h-3" />} label="Facebook" external />}
          {business.contactInfo.instagram && <ContactChip href={business.contactInfo.instagram} icon={<Instagram className="w-3 h-3" />} label="Instagram" external />}
          {business.contactInfo.linkedin && <ContactChip href={business.contactInfo.linkedin} icon={<Linkedin className="w-3 h-3" />} label="LinkedIn" external />}
          {business.contactInfo.tiktok && <ContactChip href={business.contactInfo.tiktok} icon={<Music2 className="w-3 h-3" />} label="TikTok" external />}
        </div>
      </div>
      {business.openingHours && business.openingHours.length > 0 && (
        <div className="space-y-1"><h4 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Horario</h4>
          {business.openingHours.map((l,i) => <div key={i} className="flex items-center gap-2 text-xs text-muted-foreground"><Clock className="w-3 h-3" />{l}</div>)}</div>
      )}
      <div className="space-y-2">
        <h4 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Lead Score</h4>
        <div className="space-y-1.5 p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
          {business.leadScoreBreakdown.noWebsite > 0 && <Row label="Sin página web" v={business.leadScoreBreakdown.noWebsite} c="text-red-400" />}
          {business.leadScoreBreakdown.goodReviews > 0 && <Row label="Buenas reseñas" v={business.leadScoreBreakdown.goodReviews} c="text-amber-400" />}
          {business.leadScoreBreakdown.hasPhone > 0 && <Row label="Teléfono" v={business.leadScoreBreakdown.hasPhone} c="text-rose-400" />}
          {business.leadScoreBreakdown.hasEmail > 0 && <Row label="Email" v={business.leadScoreBreakdown.hasEmail} c="text-blue-400" />}
          {business.leadScoreBreakdown.webQuality > 0 && <Row label="Web baja calidad" v={business.leadScoreBreakdown.webQuality} c="text-red-400" />}
          {business.leadScoreBreakdown.presenceBonus !== 0 && <Row label="Penalización" v={business.leadScoreBreakdown.presenceBonus} c="text-red-400" />}
        </div>
      </div>
      <OutreachPanel business={business} />
    </motion.div>
  );
}

function ContactChip({ href, icon, label, external }: { href: string; icon: React.ReactNode; label: string; external?: boolean }) {
  return <a href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}
    onClick={e => e.stopPropagation()}
    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.02] hover:bg-white/[0.05] border border-white/[0.04] hover:border-white/[0.08] text-xs transition-all duration-200">{icon}{label}</a>;
}

function Row({ label, v, c }: { label: string; v: number; c: string }) {
  return <div className="flex justify-between items-center text-xs"><span className="text-muted-foreground">{label}</span><span className={cn("font-mono font-medium", c)}>{v > 0 ? "+" : ""}{v}</span></div>;
}

function OutreachPanel({ business }: { business: BusinessLead }) {
  const [show, setShow] = useState(false);
  const [type, setType] = useState<"email"|"whatsapp">("email");
  const [copied, setCopied] = useState(false);
  const outreach = generateOutreachMessage(business);
  const msg = type === "email" ? outreach.fullMessage : generateWhatsAppMessage(business);
  const copy = async () => { await navigator.clipboard.writeText(msg); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return <div className="space-y-3"><Separator className="bg-white/[0.04]" />
    {!show ? (
      <button onClick={e => { e.stopPropagation(); setShow(true); }}
        className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-red-600/5 border border-red-600/10 hover:border-red-600/20 hover:bg-red-600/8 transition-all duration-300">
        <MessageSquare className="w-4 h-4 text-red-400" /><span className="text-sm font-medium text-red-400">Generar mensaje de contacto</span><Sparkles className="w-3.5 h-3.5 text-amber-400" />
      </button>
    ) : (
      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="space-y-3">
        <div className="flex items-center justify-between"><h4 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">💬 Mensaje personalizado</h4>
          <button onClick={e => { e.stopPropagation(); setShow(false); }} className="text-muted-foreground hover:text-foreground"><X className="w-3.5 h-3.5" /></button></div>
        <div className="flex gap-1 p-0.5 bg-white/[0.03] rounded-lg">
          {(["email","whatsapp"] as const).map(t => (
            <button key={t} onClick={e => { e.stopPropagation(); setType(t); }}
              className={cn("flex-1 px-3 py-1.5 rounded-md text-xs font-medium transition-all", type === t ? "bg-red-600/10 text-red-400" : "text-muted-foreground hover:text-foreground")}>
              {t === "email" ? "📧 Email" : "💬 WhatsApp"}</button>
          ))}</div>
        <div className="p-4 rounded-xl bg-white/[0.02] border border-white/[0.04] text-sm whitespace-pre-line leading-relaxed max-h-64 overflow-y-auto">{msg}</div>
        <div className="flex gap-2">
          <Button size="sm" variant="glass-red" onClick={e => { e.stopPropagation(); copy(); }} className="flex-1 gap-2 text-[11px]">{copied ? <><Check className="w-3.5 h-3.5" />Copiado</> : <><Copy className="w-3.5 h-3.5" />Copiar</>}</Button>
          {business.contactInfo.whatsapp && <Button size="sm" variant="glass" onClick={e => { e.stopPropagation(); window.open(`${business.contactInfo.whatsapp}?text=${encodeURIComponent(generateWhatsAppMessage(business))}`, "_blank"); }} className="gap-2 text-[11px]"><MessageCircle className="w-3.5 h-3.5" />Enviar WA</Button>}
        </div>
      </motion.div>
    )}
  </div>;
}
