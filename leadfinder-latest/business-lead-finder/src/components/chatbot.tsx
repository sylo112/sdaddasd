"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X, Send, Bot, Zap, Loader2, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Message { id: string; role: "user" | "bot"; content: string; }

const KNOWLEDGE: Record<string, string> = {
  "qué es": "LeadFinder es un motor de prospección que analiza negocios locales y detecta oportunidades de desarrollo web. Escanea Google Places, analiza sitios web automáticamente y asigna un Lead Score de 0-100 para priorizar a quién contactar primero.",
  "cómo funciona": "1️⃣ Buscas una ciudad\n2️⃣ Consulta Google Places API\n3️⃣ Analiza cada sitio web (HTTPS, responsive, velocidad, errores)\n4️⃣ Calcula Lead Score 0-100\n5️⃣ Filtra, ordena y exporta resultados\n\nSin API key → modo demo automático.",
  "lead score": "Puntuación 0-100 que indica potencial como cliente:\n• Sin web → +40 pts\n• Web rota → +35 pts\n• Web mala → hasta +25 pts\n• Buenas reseñas (≥4★) → +10 pts\n• Teléfono → +10 pts\n• Web excelente → -10 pts",
  "filtros": "Filtra por: presencia web, categoría (restaurantes, clínicas...), email, teléfono, valoración mínima. Se combinan entre sí.",
  "exportar": "CSV, Excel y JSON. Incluye todos los datos: nombre, categoría, teléfono, web, lead score, etc.",
  "mensajes": "Cada tarjeta tiene un botón 'Generar mensaje de contacto' que crea un pitch profesional personalizado según su situación (sin web, web mala, etc). Versión Email y WhatsApp, con botón de copiar.",
  "default": "¡Hola! Soy el asistente de LeadFinder. Pregúntame sobre:\n\n📊 Lead Score\n🔍 Análisis de webs\n📱 Redes sociales\n💬 Mensajes personalizados\n📁 Exportación\n🎯 Filtros\n\nEscribe tu pregunta 😎",
};

function findAnswer(q: string): string {
  const ql = q.toLowerCase().trim();
  if (/hola|hey|buenas/i.test(ql)) return "¡Hola! 👋 Pregúntame cualquier cosa sobre LeadFinder.";
  if (/gracias/i.test(ql)) return "¡De nada! A por esos leads 🚀";
  const kws: [RegExp, string][] = [[/qué es|que es/i, "qué es"],[/cómo funciona|como funciona/i, "cómo funciona"],[/lead score|puntuación|scoring/i, "lead score"],[/filtro|categor/i, "filtros"],[/export/i, "exportar"],[/mensaje|contact|pitch/i, "mensajes"]];
  for (const [rx, key] of kws) if (rx.test(ql)) return KNOWLEDGE[key];
  return KNOWLEDGE["default"];
}

export function ChatBot() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Message[]>([{ id: "w", role: "bot", content: "¡Hola! 👋 Soy el asistente de **LeadFinder**. Pregúntame lo que necesites." }]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);

  const send = () => {
    const t = input.trim(); if (!t) return;
    setMsgs(p => [...p, { id: Date.now().toString(), role: "user", content: t }]); setInput(""); setTyping(true);
    setTimeout(() => { setMsgs(p => [...p, { id: (Date.now()+1).toString(), role: "bot", content: findAnswer(t) }]); setTyping(false); }, 500 + Math.random() * 500);
  };

  return (<>
    <AnimatePresence>{!open && <motion.button initial={{scale:0,opacity:0}} animate={{scale:1,opacity:1}} exit={{scale:0,opacity:0}} onClick={() => setOpen(true)}
      className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-2xl bg-gradient-to-br from-red-600 to-rose-600 flex items-center justify-center shadow-lg shadow-red-600/20 hover:shadow-red-600/30 transition-all duration-300 group">
      <Bot className="w-6 h-6 text-white group-hover:scale-110 transition-transform" />
    </motion.button>}</AnimatePresence>
    <AnimatePresence>{open && <motion.div initial={{opacity:0,y:16,scale:.97}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:16,scale:.97}} transition={{duration:.2}}
      className="fixed bottom-6 right-6 z-50 w-[380px] max-w-[calc(100vw-2rem)] h-[500px] rounded-2xl glass border-white/[0.06] flex flex-col overflow-hidden shadow-2xl">
      <div className="shrink-0 flex items-center justify-between px-4 py-3 border-b border-white/[0.04]">
        <div className="flex items-center gap-2.5"><div className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-600 to-rose-600 flex items-center justify-center"><Zap className="w-4 h-4 text-white" /></div>
          <div><h3 className="text-sm font-semibold">LeadBot</h3><p className="text-[10px] text-muted-foreground">Asistente IA</p></div></div>
        <button onClick={() => setOpen(false)} className="p-1.5 rounded-lg hover:bg-white/[0.05] text-muted-foreground"><X className="w-4 h-4" /></button>
      </div>
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {msgs.map(m => <motion.div key={m.id} initial={{opacity:0,y:6}} animate={{opacity:1,y:0}} className={`flex gap-2 ${m.role==="user"?"justify-end":"justify-start"}`}>
          {m.role==="bot" && <div className="w-6 h-6 rounded-md bg-red-600/10 flex items-center justify-center shrink-0 mt-1"><Zap className="w-3 h-3 text-red-400" /></div>}
          <div className={`max-w-[85%] px-3.5 py-2.5 rounded-xl text-sm whitespace-pre-line ${m.role==="user"?"bg-gradient-to-r from-red-600 to-rose-600 text-white rounded-br-md":"bg-white/[0.03] border border-white/[0.04] rounded-bl-md"}`}>{m.content}</div>
          {m.role==="user" && <div className="w-6 h-6 rounded-md bg-rose-600/10 flex items-center justify-center shrink-0 mt-1"><User className="w-3 h-3 text-rose-400" /></div>}
        </motion.div>)}
        {typing && <div className="flex gap-2 items-center px-2"><div className="flex gap-1"><span className="w-2 h-2 rounded-full bg-red-400/60 animate-bounce" /><span className="w-2 h-2 rounded-full bg-red-400/60 animate-bounce" style={{animationDelay:"150ms"}} /><span className="w-2 h-2 rounded-full bg-red-400/60 animate-bounce" style={{animationDelay:"300ms"}} /></div></div>}
        <div ref={endRef} />
      </div>
      <div className="shrink-0 p-3 border-t border-white/[0.04]">
        <div className="flex gap-2"><Input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key==="Enter"&&!e.shiftKey) { e.preventDefault(); send(); }}} placeholder="Pregunta algo..." className="h-10 text-sm bg-white/[0.03] border-white/[0.04] rounded-xl" />
          <Button size="icon" onClick={send} disabled={!input.trim()} className="h-10 w-10 rounded-xl bg-red-600 hover:bg-red-400 text-white"><Send className="w-4 h-4" /></Button></div>
        <div className="flex flex-wrap gap-1.5 mt-2">
          {["Lead Score","Filtros","Exportar","Mensajes"].map(s => <button key={s} onClick={() => { setInput(s); setTimeout(() => { setMsgs(p => [...p, { id: Date.now().toString(), role: "user", content: s }]); setTyping(true); setTimeout(() => { setMsgs(p => [...p, { id: (Date.now()+1).toString(), role: "bot", content: findAnswer(s) }]); setTyping(false); }, 500); }, 100); }} className="px-2 py-1 text-[10px] rounded-lg bg-white/[0.02] border border-white/[0.04] text-muted-foreground hover:text-red-400 hover:border-red-600/20 transition-all">{s}</button>)}</div>
      </div>
    </motion.div>}</AnimatePresence>
  </>);
}
