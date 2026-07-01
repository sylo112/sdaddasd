// ─── Outreach Message Generator ───
// Generates personalized, professional sales messages in Spanish
// tailored to each business's digital presence situation.

import type { BusinessLead, WebsiteAnalysis } from "./types";

interface MessageVariant {
  subject: string;
  greeting: string;
  body: string;
  callToAction: string;
  signature: string;
  tone: "urgent" | "consultative" | "friendly" | "technical";
}

/**
 * Generate a personalized outreach message for a business lead.
 * Adapts the tone and content based on their digital situation.
 */
export function generateOutreachMessage(business: BusinessLead): {
  fullMessage: string;
  subject: string;
  tone: string;
  keyPoints: string[];
} {
  const analysis = business.websiteAnalysis;
  const name = business.name;
  const category = business.categoryLabel.toLowerCase();

  // ── SCENARIO 1: No website at all ──
  if (!analysis || !analysis.hasWebsite) {
    const variant = buildNoWebsiteMessage(name, category, business);
    return {
      fullMessage: formatFull(variant),
      subject: variant.subject,
      tone: variant.tone,
      keyPoints: getKeyPoints("no-web", business),
    };
  }

  // ── SCENARIO 2: Website not accessible / broken ──
  if (analysis.hasWebsite && !analysis.isAccessible) {
    const variant = buildBrokenSiteMessage(name, category, analysis, business);
    return {
      fullMessage: formatFull(variant),
      subject: variant.subject,
      tone: variant.tone,
      keyPoints: getKeyPoints("broken", business),
    };
  }

  // ── SCENARIO 3: Bad quality website (< 50) ──
  if (analysis.hasWebsite && analysis.qualityScore < 50) {
    const variant = buildBadQualityMessage(name, category, analysis, business);
    return {
      fullMessage: formatFull(variant),
      subject: variant.subject,
      tone: variant.tone,
      keyPoints: getKeyPoints("bad-quality", business),
    };
  }

  // ── SCENARIO 4: Mediocre website (50-70) ──
  if (analysis.hasWebsite && analysis.qualityScore < 70) {
    const variant = buildMediocreMessage(name, category, analysis, business);
    return {
      fullMessage: formatFull(variant),
      subject: variant.subject,
      tone: variant.tone,
      keyPoints: getKeyPoints("mediocre", business),
    };
  }

  // ── SCENARIO 5: Decent website, offer improvements ──
  const variant = buildImprovementMessage(name, category, analysis, business);
  return {
    fullMessage: formatFull(variant),
    subject: variant.subject,
    tone: variant.tone,
    keyPoints: getKeyPoints("improve", business),
  };
}

// ── Message Builders ──

function buildNoWebsiteMessage(
  name: string,
  category: string,
  business: BusinessLead
): MessageVariant {
  const rating = business.rating;
  const reviews = business.reviewCount;
  const hasPhone = !!business.phone;

  const ratingLine =
    rating && rating >= 4.0
      ? `He visto que tenéis una valoración excelente de ${rating}⭐ con ${reviews} reseñas, lo que demuestra que hacéis un gran trabajo.`
      : rating && rating > 0
        ? `He visto que tenéis ${reviews} reseñas, lo que indica que sois un negocio con trayectoria.`
        : "";

  const lossLine = `Sin embargo, he notado que no tenéis página web. Hoy en día, más del 80% de los clientes buscan negocios como el vuestro en Google antes de decidirse, y sin web estáis perdiendo una cantidad enorme de clientes potenciales cada mes.`;

  const contactLine = hasPhone
    ? `Me encantaría llamaros para contaros cómo podemos solucionarlo en menos de una semana.`
    : `Me encantaría comentaros las opciones sin compromiso — ¿cuándo os viene bien?`;

  return {
    subject: `Vuestra presencia online — oportunidad para ${name}`,
    greeting: `Hola, equipo de ${name} 👋`,
    body: [
      `Me presento: soy Zenn, desarrollador web especializado en crear páginas web para ${category}s como la vuestra.`,
      ratingLine,
      lossLine,
      `Os ofrezco una solución completa: página web profesional, optimizada para Google, responsive (móvil), con certificado SSL y diseñada para convertir visitas en clientes. Sin letra pequeña, sin cuotas ocultas.`,
      contactLine,
    ]
      .filter(Boolean)
      .join("\n\n"),
    callToAction: `¿Os interesaría saber lo que cuesta tener vuestra web profesional? Os preparo un presupuesto sin compromiso.`,
    signature: "Un saludo,\nZenn",
    tone: "urgent",
  };
}

function buildBrokenSiteMessage(
  name: string,
  category: string,
  analysis: WebsiteAnalysis,
  business: BusinessLead
): MessageVariant {
  return {
    subject: `Problema con vuestra web — ${name}`,
    greeting: `Hola, equipo de ${name} 👋`,
    body: [
      `Soy Zenn, desarrollador web. Estaba buscando ${category}s en la zona y al intentar entrar en vuestra web me he encontrado con que no carga correctamente.`,
      `Esto es un problema grave: cada persona que intenta visitar vuestra web se va con la impresión de que el negocio no funciona o está cerrado. Estáis perdiendo clientes cada día sin saberlo.`,
      `Puedo solucionarlo rápido: arreglar la web actual o crearos una nueva, más rápida, bonita y que convierta visitas en clientes reales.`,
      `Si queréis, lo miramos sin compromiso.`,
    ].join("\n\n"),
    callToAction: `¿Os viene bien que os llame y lo comentamos 5 minutos?`,
    signature: "Un saludo,\nZenn",
    tone: "urgent",
  };
}

function buildBadQualityMessage(
  name: string,
  category: string,
  analysis: WebsiteAnalysis,
  business: BusinessLead
): MessageVariant {
  const problems: string[] = [];
  if (!analysis.hasHttps) problems.push("no tiene HTTPS (Google os penaliza por esto)");
  if (!analysis.isResponsive) problems.push("no se ve bien en móviles (donde está el 70% del tráfico)");
  if (analysis.hasErrors) problems.push("tiene errores visibles que ahuyentan clientes");
  if (analysis.loadTimeMs && analysis.loadTimeMs > 3000) problems.push("carga lento y la gente se va");

  const problemsText =
    problems.length > 0
      ? `He notado varios problemas: ${problems.join(", ")}.`
      : "He notado que el diseño y la estructura tienen margen de mejora importante.";

  return {
    subject: `Mejora para vuestra web — ${name}`,
    greeting: `Hola, equipo de ${name} 👋`,
    body: [
      `Soy Zenn, desarrollador web. Estuve mirando vuestra página y creo que estáis perdiendo clientes sin daros cuenta.`,
      problemsText,
      `Os puedo crear una web profesional desde cero: diseño moderno, rápida, que se vea perfecta en móvil, optimizada para aparecer en Google y con certificado de seguridad.`,
      `La inversión se recupera con los primeros clientes que la web os traiga — y yo me encargo de que eso pase.`,
    ].join("\n\n"),
    callToAction: `¿Charlamos 5 minutos? Os cuento lo que haría en vuestro caso, sin compromiso.`,
    signature: "Un saludo,\nZenn",
    tone: "consultative",
  };
}

function buildMediocreMessage(
  name: string,
  category: string,
  analysis: WebsiteAnalysis,
  business: BusinessLead
): MessageVariant {
  const improvements: string[] = [];
  if (!analysis.isResponsive) improvements.push("adaptarla a móviles");
  if (!analysis.hasHttps) improvements.push("añadir seguridad HTTPS");
  if (analysis.loadTimeMs && analysis.loadTimeMs > 2000) improvements.push("acelerar la carga");
  if (!analysis.looksModern) improvements.push("renovar el diseño");

  const impText =
    improvements.length > 0
      ? `Veo que podríais mejorar varios aspectos: ${improvements.join(", ")}.`
      : "Creo que con unos ajustes de diseño y optimización, vuestra web podría captar muchos más clientes.";

  return {
    subject: `Potencial de mejora en vuestra web — ${name}`,
    greeting: `Hola, equipo de ${name} 👋`,
    body: [
      `Soy Zenn, desarrollador web especializado en ${category}s. He visto vuestra web y aunque funciona, creo que está lejos de su verdadero potencial.`,
      impText,
      `Mi enfoque no es solo hacer webs bonitas, sino que conviertan visitas en clientes. Trabajo la velocidad, el posicionamiento en Google y la experiencia de usuario para que cada visita cuente.`,
      `Una buena web puede marcar la diferencia entre un cliente que elige vuestro negocio o el de la competencia.`,
    ].join("\n\n"),
    callToAction: `¿Os apetece que lo hablemos sin prisa? Os doy mi valoración honesta y sin compromiso.`,
    signature: "Un saludo,\nZenn",
    tone: "consultative",
  };
}

function buildImprovementMessage(
  name: string,
  category: string,
  analysis: WebsiteAnalysis,
  business: BusinessLead
): MessageVariant {
  return {
    subject: `Una idea para vuestra web — ${name}`,
    greeting: `Hola, equipo de ${name} 👋`,
    body: [
      `Soy Zenn, desarrollador web. He visto vuestra página y la verdad es que está bastante bien — se nota que os preocupáis por vuestra presencia digital.`,
      `Aun así, siempre hay margen de mejora. Me especializo en optimización avanzada: velocidad de carga, conversión de visitas en clientes, SEO técnico, integración con reservas/pedidos...`,
      `Si alguna vez os planteáis dar el siguiente salto con vuestra web o necesitáis funcionalidades nuevas (tienda online, sistema de reservas, área de clientes...), estaré encantado de ayudaros.`,
    ].join("\n\n"),
    callToAction: `Os dejo mi contacto por si surge cualquier proyecto. ¡Seguid así!`,
    signature: "Un saludo,\nZenn",
    tone: "friendly",
  };
}

// ── Helpers ──

function formatFull(v: MessageVariant): string {
  return `${v.subject}\n\n${v.greeting}\n\n${v.body}\n\n${v.callToAction}\n\n${v.signature}`;
}

function getKeyPoints(
  scenario: "no-web" | "broken" | "bad-quality" | "mediocre" | "improve",
  business: BusinessLead
): string[] {
  const points: string[] = [];

  switch (scenario) {
    case "no-web":
      points.push("🎯 No tienen presencia digital → oportunidad máxima");
      points.push("📊 80% de clientes buscan en Google antes de comprar");
      if (business.rating && business.rating >= 4.0)
        points.push(`⭐ ${business.rating}★ de valoración → negocio de calidad contrastada`);
      if (business.phone)
        points.push("📞 Tienen teléfono → fácil contactar");
      if (business.reviewCount > 50)
        points.push(`🔥 ${business.reviewCount} reseñas → mucho volumen de clientes`);
      break;

    case "broken":
      points.push("⚠️ Web caída o rota → urgencia de solución");
      points.push("💸 Cada visita fallida = cliente perdido");
      points.push("⚡ Solución rápida: arreglo o web nueva en días");
      break;

    case "bad-quality":
      points.push("📉 Web de baja calidad → necesitan redesign completo");
      if (!business.websiteAnalysis?.hasHttps)
        points.push("🔓 Sin HTTPS → Google les penaliza");
      if (!business.websiteAnalysis?.isResponsive)
        points.push("📱 No responsive → pierden el 70% del tráfico móvil");
      break;

    case "mediocre":
      points.push("🔧 Web funcional pero con carencias importantes");
      points.push("💡 Enfoque en mejoras concretas y medibles");
      points.push("🎨 Oportunidad de diferenciarse de la competencia");
      break;

    case "improve":
      points.push("✅ Ya tienen buena web → enfoque en optimización");
      points.push("🚀 Propuesta de valor añadido (SEO, velocidad, funcionalidades)");
      points.push("🤝 Tono amigable, relación a largo plazo");
      break;
  }

  return points;
}

/**
 * Generate a WhatsApp-friendly short version.
 * More casual, shorter, with emojis.
 */
export function generateWhatsAppMessage(business: BusinessLead): string {
  const analysis = business.websiteAnalysis;
  const name = business.name;

  if (!analysis || !analysis.hasWebsite) {
    return [
      `👋 Hola! Soy Zenn, desarrollador web.`,
      ``,
      `He visto que ${name} no tiene página web y con las reseñas tan buenas que tenéis, seguro que estáis perdiendo muchos clientes que os buscan en Google 🎯`,
      ``,
      `Os puedo hacer una web profesional en pocos días, sin compromiso. ¿Os interesa que os cuente?`,
    ].join("\n");
  }

  if (!analysis.isAccessible) {
    return [
      `👋 Hola! Soy Zenn, desarrollador web.`,
      ``,
      `He intentado entrar en la web de ${name} y no carga 😕 — eso significa que estáis perdiendo clientes sin saberlo.`,
      ``,
      `¿Queréis que lo revise sin compromiso y os diga cómo solucionarlo?`,
    ].join("\n");
  }

  if (analysis.qualityScore < 50) {
    return [
      `👋 Hola! Soy Zenn, desarrollador web.`,
      ``,
      `He visto la web de ${name} y creo que con una mejora de diseño podríais atraer muchos más clientes. Ahora mismo tiene varias carencias que os hacen perder oportunidades.`,
      ``,
      `¿Os cuento en 2 minutos lo que haría? Sin compromiso ✌️`,
    ].join("\n");
  }

  return [
    `👋 Hola! Soy Zenn, desarrollador web.`,
    ``,
    `Me ha gustado mucho ${name}. Tenéis una presencia digital decente pero creo que podemos llevarla al siguiente nivel 🚀`,
    ``,
    `¿Charlamos cuando tengáis un hueco?`,
  ].join("\n");
}
