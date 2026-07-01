"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Check, X, Zap, TrendingUp, Shield, Globe, Users, MessageSquare,
  BarChart3, Target, Code, Star, ArrowRight, Mail, Sparkles,
  Layers,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface Plan {
  name: string; price: string; period: string; desc: string;
  popular: boolean; badge: string;
  features: string[]; cta: string; href: string;
}

interface FeatureRow { id: string; label: string; }

const ALL_FEATURES: FeatureRow[] = [
  { id: "ilimitado", label: "Ciudades ilimitadas" },
  { id: "credit5000", label: "5.000 negocios/día" },
  { id: "credit500", label: "500 negocios/día" },
  { id: "credit50", label: "50 negocios/día" },
  { id: "csv", label: "Exportación CSV" },
  { id: "csvfull", label: "Exportación CSV + Excel + JSON" },
  { id: "leadscore", label: "Lead Score inteligente (0-100)" },
  { id: "ia", label: "IA: mensajes personalizados" },
  { id: "filtros", label: "Filtros avanzados" },
  { id: "ssl", label: "Detección webs sin SSL" },
  { id: "lentas", label: "Detección webs lentas (+3s)" },
  { id: "responsive", label: "Detección webs no responsive" },
  { id: "gmb", label: "Google Business sin optimizar" },
  { id: "redes", label: "Detección redes sociales" },
  { id: "soporte", label: "Soporte prioritario" },
  { id: "api", label: "API privada" },
  { id: "marcablanca", label: "Marca blanca" },
  { id: "crm", label: "Integración CRM" },
  { id: "multi", label: "Multiusuario (hasta 5)" },
];

function hasFeature(features: string[], id: string): boolean {
  return features.includes(id);
}

function cellValue(features: string[], ids: string[]): string | boolean {
  for (const id of ids) {
    if (features.includes(id)) return true;
  }
  return false;
}

export default function LandingPage() {
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");
  const price = (p: string) => billing === "yearly" ? String(Math.round(Number(p) * 0.8)) : p;

  const PLANS: Plan[] = [
    {
      name: "Starter", price: "9", period: "mes", desc: "Para empezar",
      popular: false, badge: "",
      features: ["credit50", "csv", "leadscore"],
      cta: "Empezar", href: "/checkout?plan=starter",
    },
    {
      name: "Pro", price: "18", period: "mes", desc: "Más vendido",
      popular: true, badge: "Más popular",
      features: ["ilimitado", "credit500", "csvfull", "leadscore", "ia", "filtros", "ssl", "lentas", "responsive", "gmb", "redes", "soporte"],
      cta: "Empezar ahora", href: "/checkout?plan=pro",
    },
    {
      name: "Agency", price: "47", period: "mes", desc: "Para agencias",
      popular: false, badge: "Escala",
      features: ["ilimitado", "credit5000", "csvfull", "leadscore", "ia", "filtros", "ssl", "lentas", "responsive", "gmb", "redes", "soporte", "api", "marcablanca", "crm", "multi"],
      cta: "Escalar", href: "/checkout?plan=agency",
    },
  ];

  const TRUST_ITEMS = [
    { icon: Shield, label: "Datos oficiales", sub: "Google Places API" },
    { icon: TrendingUp, label: "+500 devs", sub: "Ya lo usan" },
    { icon: Star, label: "4.9/5", sub: "Valoración media" },
    { icon: Globe, label: "España", sub: "Cobertura nacional" },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="sticky top-0 z-40 border-b border-white/[0.04] bg-background/80 backdrop-blur-2xl">
        <div className="container max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-600 to-rose-600 flex items-center justify-center shadow-lg shadow-red-600/10">
              <span className="text-white font-bold text-sm">Z</span>
            </div>
            <span className="font-bold text-sm tracking-tight">Zenn · LeadFinder</span>
          </div>
          <div className="flex items-center gap-3">
            <a href="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">App</a>
            <Button variant="gradient" size="sm" className="text-[12px]">Acceder al plan Pro</Button>
          </div>
        </div>
      </nav>

      {/* Decorative orbs */}
      <div className="fixed pointer-events-none inset-0 z-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] rounded-full bg-red-600/5 blur-[150px]" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[400px] h-[400px] rounded-full bg-amber-500/5 blur-[150px]" />
      </div>

      <main className="relative z-10">
        {/* Hero */}
        <section className="pt-20 pb-16 text-center px-4">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border-white/[0.06] text-red-400 text-xs mb-8">
            <Sparkles className="w-3.5 h-3.5" /> Compra ahora y empieza a conseguir clientes hoy
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.6 }}
            className="text-4xl sm:text-6xl font-bold tracking-tight mb-6 max-w-3xl mx-auto leading-[1.1]">
            Consigue clientes con{" "}
            <span className="bg-gradient-to-r from-red-400 via-rose-400 to-amber-400 bg-clip-text text-transparent">LeadFinder Pro</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.5 }}
            className="text-lg text-muted-foreground max-w-xl mx-auto mb-8">
            Detecta negocios que necesitan webs. Oportunidades en tu ciudad sin buscar ni competir.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a href="/checkout?plan=pro">
              <Button variant="premium" size="xl" className="text-base px-10">Acceder al plan Pro <ArrowRight className="w-5 h-5 ml-2" /></Button>
            </a>
            <a href="/checkout?plan=starter">
              <Button variant="glass" size="xl" className="text-base">Ver planes</Button>
            </a>
          </motion.div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
            className="flex flex-wrap items-center justify-center gap-6 mt-14 pt-10 border-t border-white/[0.04] max-w-2xl mx-auto">
            {TRUST_ITEMS.map(t => (
              <div key={t.label} className="flex items-center gap-2.5 text-sm text-muted-foreground">
                <t.icon className="w-4 h-4 text-red-400" />
                <div className="text-left"><div className="text-foreground font-medium text-xs">{t.label}</div><div className="text-[10px]">{t.sub}</div></div>
              </div>
            ))}
          </motion.div>
        </section>

        {/* Pricing table */}
        <section id="pricing" className="py-20 px-4">
          <div className="max-w-2xl mx-auto text-center mb-10">
            <Badge className="mb-4 bg-red-500/10 text-red-400 border-red-500/20">Precios</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold mb-3">Planes simples y transparentes</h2>
            <p className="text-muted-foreground text-lg">Sin permanencia. Sin sorpresas. Cancela cuando quieras.</p>
          </div>

          {/* Billing toggle */}
          <div className="flex items-center justify-center gap-4 mb-12">
            <span className={cn("text-base", billing === "monthly" ? "text-white font-semibold" : "text-muted-foreground")}>Mensual</span>
            <button onClick={() => setBilling(b => b === "monthly" ? "yearly" : "monthly")}
              className={cn("relative w-14 h-7 rounded-full transition-all duration-300", billing === "yearly" ? "bg-red-600" : "bg-white/[0.08]")}>
              <motion.div animate={{ x: billing === "yearly" ? 28 : 2 }} className="absolute top-1 w-5 h-5 rounded-full bg-white shadow-md" />
            </button>
            <span className={cn("text-base flex items-center gap-2", billing === "yearly" ? "text-white font-semibold" : "text-muted-foreground")}>
              Anual <Badge className="bg-red-500/15 text-red-400 border-red-500/20 text-[11px] ml-1">-20%</Badge>
            </span>
          </div>

          {/* Table */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
            className="max-w-3xl mx-auto rounded-2xl border border-white/[0.06] overflow-hidden bg-white/[0.01]">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/[0.06]">
                  <th className="text-left p-5 text-sm font-semibold text-white w-[25%]">Plan</th>
                  {PLANS.map(p => (
                    <th key={p.name} className={cn("p-5 text-center", p.popular && "bg-red-600/[0.06]")}>
                      <span className={cn("text-sm font-bold", p.popular && "text-red-400")}>{p.name}</span>
                      {p.popular && <span className="block text-[10px] text-red-400/60 mt-0.5">Más popular</span>}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {/* Price */}
                <tr className="bg-white/[0.02]">
                  <td className="p-5 text-sm text-muted-foreground">Precio mensual</td>
                  {PLANS.map(p => (
                    <td key={p.name} className={cn("p-5 text-center", p.popular && "bg-red-600/[0.06]")}>
                      <span className="text-2xl font-extrabold">{price(p.price)}€</span>
                      <span className="text-sm text-muted-foreground">/mes</span>
                    </td>
                  ))}
                </tr>
                {/* Features */}
                {ALL_FEATURES.map((feat, fi) => {
                  const show = PLANS.some(p => hasFeature(p.features, feat.id));
                  if (!show) return null;
                  return (
                    <tr key={fi}>
                      <td className="p-4 text-sm text-muted-foreground">{feat.label}</td>
                      {PLANS.map(p => (
                        <td key={p.name} className={cn("p-4 text-center", p.popular && "bg-red-600/[0.06]")}>
                          {hasFeature(p.features, feat.id) ? (
                            <Check className="w-5 h-5 text-red-400 mx-auto" />
                          ) : (
                            <X className="w-4 h-4 text-white/[0.06] mx-auto" />
                          )}
                        </td>
                      ))}
                    </tr>
                  );
                })}
                {/* CTA */}
                <tr>
                  <td className="p-5"></td>
                  {PLANS.map(p => (
                    <td key={p.name} className={cn("p-5 text-center", p.popular && "bg-red-600/[0.06]")}>
                      <a href={p.href}>
                        <Button variant={p.popular ? "gradient" : "glass"} className="w-full text-sm font-semibold">
                          {p.cta}
                        </Button>
                      </a>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </motion.div>
        </section>

        {/* Testimonials */}
        <section className="py-16 px-4">
          <div className="max-w-2xl mx-auto text-center mb-10">
            <h2 className="text-3xl font-bold mb-3">+200 devs ya lo usan</h2>
            <p className="text-muted-foreground">Esto es lo que dicen</p>
          </div>
          <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {TESTIMONIALS.map((t, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.02 }}
                className="p-5 rounded-xl glass-card border border-white/[0.04]">
                <div className="flex items-center gap-1 mb-2 text-amber-400 text-sm">{"★".repeat(t.stars)}</div>
                <p className="text-sm text-muted-foreground mb-3 leading-relaxed">{t.text}</p>
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center text-white text-[10px] font-bold">{t.name.charAt(0)}</div>
                  <div><p className="text-xs font-medium">{t.name}</p><p className="text-[10px] text-muted-foreground">{t.role}</p></div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-white/[0.04]">
          <div className="container max-w-7xl mx-auto px-4 py-8 text-center text-xs text-muted-foreground">
            <p>© 2026 Zenn. Todos los derechos reservados.</p>
          </div>
        </footer>
      </main>
    </div>
  );
}

const TESTIMONIALS = [
  { name: "Alejandro M.", role: "Desarrollador freelance", stars: 5, text: "Encontré 12 clientes en mi primer mes. LeadFinder paga la suscripción en el primer cliente. Brutal." },
  { name: "María G.", role: "CEO Agencia Web", stars: 5, text: "Tenemos 3 comerciales usando LeadFinder. Cada uno cierra mínimo 2 clientes por semana. Rentabilidad del 400%." },
  { name: "Carlos R.", role: "Fullstack Developer", stars: 5, text: "Antes perdía horas buscando negocios manualmente. Ahora en 10 minutos tengo 50 leads cualificados con su análisis." },
  { name: "Lucía F.", role: "Diseñadora UI/UX", stars: 5, text: "Lo uso para prospectar negocios con webs feas. Les enseño el análisis y el 90% pide presupuesto." },
  { name: "Javier P.", role: "WordPress Developer", stars: 5, text: "El lead score es lo mejor. Ya no pierdo el tiempo con negocios que no van a comprar. Voy directo a los de 80+." },
  { name: "Sandra V.", role: "Agencia Marketing", stars: 5, text: "Integré la API en nuestro CRM. Ahora el equipo de ventas tiene leads frescos cada mañana sin hacer nada." },
];
