"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CreditCard, Lock, Check, ArrowLeft, Sparkles,
  Calendar, ShieldCheck, Zap, Crown, Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Plan {
  id: string;
  name: string;
  price: number;
  period: string;
  credits: number;
  icon: React.ReactNode;
  features: string[];
  color: string;
  popular: boolean;
}

const PLANS: Plan[] = [
  {
    id: "starter", name: "Starter", price: 9, period: "mes", credits: 50,
    icon: <Sparkles className="w-5 h-5" />,
    features: ["1 ciudad", "50 créditos/día", "Exportación CSV", "Lead Score básico"],
    color: "from-slate-600 to-slate-500", popular: false,
  },
  {
    id: "pro", name: "Pro", price: 18, period: "mes", credits: 500,
    icon: <Zap className="w-5 h-5" />,
    features: ["Ciudades ilimitadas", "500 créditos/día", "IA mensajes", "Exportación completa", "Filtros avanzados", "Soporte prioritario"],
    color: "from-red-600 to-rose-600", popular: true,
  },
  {
    id: "agency", name: "Agency", price: 47, period: "mes", credits: 5000,
    icon: <Crown className="w-5 h-5" />,
    features: ["5.000 créditos/día", "API privada", "Multiusuario", "Marca blanca", "Integración CRM"],
    color: "from-amber-500 to-orange-500", popular: false,
  },
];

type Step = "select" | "payment" | "processing" | "success";

export default function CheckoutPage() {
  const [step, setStep] = useState<Step>("select");
  const [selected, setSelected] = useState<string>("pro");
  const [annual, setAnnual] = useState(true);
  const [card, setCard] = useState({ number: "", expiry: "", cvc: "", name: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [planLocked, setPlanLocked] = useState(false);

  const plan = PLANS.find(p => p.id === selected)!;
  const price = annual ? Math.round(plan.price * 12 * 0.8 * 100) / 100 : plan.price;
  const displayPrice = annual ? `${price}€/año` : `${plan.price}€/mes`;

  const validateCard = () => {
    const e: Record<string, string> = {};
    if (!card.name.trim()) e.name = "Nombre requerido";
    if (card.number.replace(/\s/g, "").length < 15) e.number = "Número inválido";
    if (!/^\d{2}\/\d{2}$/.test(card.expiry)) e.expiry = "Formato MM/AA";
    else {
      const [m, y] = card.expiry.split("/").map(Number);
      if (m < 1 || m > 12) e.expiry = "Mes inválido";
    }
    if (!/^\d{3,4}$/.test(card.cvc)) e.cvc = "CVC inválido";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handlePay = () => {
    if (!validateCard()) return;
    setStep("processing");
    // Simulate payment processing
    setTimeout(() => {
      setStep("success");
      setPlanLocked(true);
      // Unlock credits
      try {
        const today = new Date().toISOString().split("T")[0];
        const limits: Record<string, number> = { starter: 50, pro: 500, agency: 5000 };
        localStorage.setItem("leadfinder_credits", JSON.stringify({
          remaining: limits[selected] || 500,
          total: limits[selected] || 500,
          used: 0,
          tier: selected,
          lastResetDate: today,
        }));
      } catch {}
    }, 2200);
  };

  const formatCard = (v: string) => v.replace(/\s/g, "").replace(/(\d{4})(?=\d)/g, "$1 ").slice(0, 19);
  const formatExpiry = (v: string) => v.replace(/\D/g, "").replace(/^(\d{2})(\d)/, "$1/$2").slice(0, 5);

  return (
    <div className="min-h-screen bg-[#050b16] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <a href="/" className="inline-flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg">Zenn</span>
            <span className="text-muted-foreground text-lg">· LeadFinder</span>
          </a>
        </div>

        <AnimatePresence mode="wait">
          {step === "select" && (
            <motion.div key="select" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <h2 className="text-xl font-bold mb-2">Elige tu plan</h2>
              <p className="text-sm text-muted-foreground mb-6">Pruébalo 7 días. Sin compromiso.</p>

              {/* Annual/Monthly toggle */}
              <div className="flex p-1 bg-white/[0.03] rounded-xl mb-6 border border-white/[0.04]">
                <button onClick={() => setAnnual(false)} className={cn("flex-1 py-2 text-sm font-medium rounded-lg transition-all", !annual ? "bg-red-600 text-white" : "text-muted-foreground hover:text-white")}>Mensual</button>
                <button onClick={() => setAnnual(true)} className={cn("flex-1 py-2 text-sm font-medium rounded-lg transition-all flex items-center justify-center gap-1.5", annual ? "bg-red-600 text-white" : "text-muted-foreground hover:text-white")}>Anual <span className="text-[10px] bg-red-400/20 px-1.5 py-0.5 rounded">-20%</span></button>
              </div>

              {/* Plan cards */}
              <div className="space-y-3 mb-6">
                {PLANS.map(p => {
                  const pPrice = annual ? Math.round(p.price * 12 * 0.8 * 100) / 100 : p.price;
                  return (
                    <button key={p.id}
                      onClick={() => setSelected(p.id)}
                      className={cn(
                        "w-full text-left p-4 rounded-xl border transition-all duration-200",
                        selected === p.id
                          ? "border-red-600/40 bg-red-600/[0.06]"
                          : "border-white/[0.04] bg-white/[0.01] hover:border-white/[0.08]"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={cn("w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center text-white", p.color)}>{p.icon}</div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold">{p.name}</span>
                              {p.popular && <span className="text-[10px] bg-red-600/20 text-red-400 px-2 py-0.5 rounded-full font-medium">Más Vendido</span>}
                            </div>
                            <span className="text-xs text-muted-foreground">{p.credits} créditos/día</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-lg">{pPrice}€</div>
                          <div className="text-[10px] text-muted-foreground">{annual ? "/año" : "/mes"}</div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <Button variant="gradient" className="w-full gap-2" onClick={() => setStep("payment")}>
                <Lock className="w-4 h-4" />
                Continuar al pago — {annual ? `${Math.round(plan.price * 12 * 0.8 * 100) / 100}€/año` : `${plan.price}€/mes`}
              </Button>
              <p className="text-[10px] text-muted-foreground text-center mt-3">
                <ShieldCheck className="w-3 h-3 inline mr-1" />
                Pago seguro · Cancela cuando quieras · 7 días de prueba
              </p>
            </motion.div>
          )}

          {step === "payment" && (
            <motion.div key="payment" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <button onClick={() => setStep("select")} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-white mb-6 transition-colors">
                <ArrowLeft className="w-4 h-4" /> Volver
              </button>
              <h2 className="text-xl font-bold mb-1">Pago seguro</h2>
              <p className="text-sm text-muted-foreground mb-6">{plan.name} · {displayPrice}</p>

              <div className="space-y-4">
                <div>
                  <label className="text-xs text-muted-foreground mb-1.5 block">Titular de la tarjeta</label>
                  <input value={card.name} onChange={e => setCard({...card, name: e.target.value})} placeholder="Nombre y apellidos"
                    className={cn("w-full px-4 py-3 rounded-xl bg-white/[0.03] border text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-red-500/40 transition-colors", errors.name ? "border-red-500/40" : "border-white/[0.06]")} />
                  {errors.name && <p className="text-[10px] text-red-400 mt-1">{errors.name}</p>}
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1.5 block">Número de tarjeta</label>
                  <div className="relative">
                    <input value={formatCard(card.number)} onChange={e => setCard({...card, number: e.target.value.replace(/\s/g, "")})}
                      placeholder="4242 4242 4242 4242" maxLength={19}
                      className={cn("w-full px-4 py-3 rounded-xl bg-white/[0.03] border text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-red-500/40 transition-colors font-mono", errors.number ? "border-red-500/40" : "border-white/[0.06]")} />
                    <CreditCard className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  </div>
                  {errors.number && <p className="text-[10px] text-red-400 mt-1">{errors.number}</p>}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1.5 block">Vencimiento</label>
                    <input value={formatExpiry(card.expiry)} onChange={e => setCard({...card, expiry: e.target.value})}
                      placeholder="MM/AA" maxLength={5}
                      className={cn("w-full px-4 py-3 rounded-xl bg-white/[0.03] border text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-red-500/40 transition-colors font-mono", errors.expiry ? "border-red-500/40" : "border-white/[0.06]")} />
                    {errors.expiry && <p className="text-[10px] text-red-400 mt-1">{errors.expiry}</p>}
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1.5 block">CVC</label>
                    <input value={card.cvc} onChange={e => setCard({...card, cvc: e.target.value.replace(/\D/g, "").slice(0,4)})}
                      placeholder="123" maxLength={4} type="password"
                      className={cn("w-full px-4 py-3 rounded-xl bg-white/[0.03] border text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-red-500/40 transition-colors font-mono", errors.cvc ? "border-red-500/40" : "border-white/[0.06]")} />
                    {errors.cvc && <p className="text-[10px] text-red-400 mt-1">{errors.cvc}</p>}
                  </div>
                </div>
              </div>

              <Button variant="gradient" className="w-full gap-2 mt-6" onClick={handlePay}>
                <Lock className="w-4 h-4" />
                Pagar {displayPrice}
              </Button>
              <p className="text-[10px] text-muted-foreground text-center mt-3">
                <ShieldCheck className="w-3 h-3 inline mr-1" />Tus datos están cifrados
              </p>
            </motion.div>
          )}

          {step === "processing" && (
            <motion.div key="processing" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              className="text-center py-12">
              <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                className="w-16 h-16 mx-auto mb-6 rounded-full border-2 border-red-500/20 border-t-red-500" />
              <h2 className="text-lg font-bold mb-2">Procesando pago</h2>
              <p className="text-sm text-muted-foreground">Verificando datos con el banco…</p>
            </motion.div>
          )}

          {step === "success" && (
            <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              className="text-center py-8">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
                className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center">
                <Check className="w-10 h-10 text-white" />
              </motion.div>
              <h2 className="text-2xl font-bold mb-2">¡Pago confirmado!</h2>
              <p className="text-sm text-muted-foreground mb-2">Plan <span className="text-red-400 font-semibold">{plan.name}</span> activado</p>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600/10 border border-red-600/20 mb-6">
                <Sparkles className="w-4 h-4 text-red-400" />
                <span className="text-sm font-mono text-red-400 font-bold">{plan.credits} créditos/día</span>
              </div>
              <Button variant="gradient" className="w-full gap-2" onClick={() => { window.location.href = "/"; }}>
                <Sparkles className="w-4 h-4" /> Ir a LeadFinder
              </Button>
              <button onClick={() => { setStep("select"); setPlanLocked(false); }}
                className="text-xs text-muted-foreground hover:text-white mt-4 transition-colors">
                Cambiar de plan
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

