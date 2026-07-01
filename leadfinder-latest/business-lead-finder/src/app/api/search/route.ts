// ─── Search API Route ───
// POST /api/search
// Body: { query: string, locationType: string }
// Response: SearchResponse
// Falls back to demo data when no Google API key is configured.

import { NextRequest, NextResponse } from "next/server";
import { searchBusinesses } from "@/lib/places";
import { analyzeWebsite } from "@/lib/website-checker";
import { enrichBusinessLead } from "@/lib/lead-scoring";
import { calculateStats } from "@/lib/filters";
import type { SearchResponse, RawPlace, BusinessCategory } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const { query, locationType } = await request.json();

    if (!query || typeof query !== "string" || query.trim().length === 0) {
      return NextResponse.json(
        { error: "Se requiere una consulta de búsqueda" },
        { status: 400 }
      );
    }

    // Build search query based on location type
    const searchQuery = buildSearchQuery(query.trim(), locationType || "city");

    // Step 1: Search Google Places
    const places = await searchBusinesses(searchQuery);

    if (places.length === 0) {
      return NextResponse.json({
        businesses: [],
        stats: null,
        query: query.trim(),
        searchedAt: new Date().toISOString(),
        message: `No se encontraron empresas para "${query}". Prueba con otra búsqueda.`,
      } satisfies SearchResponse & { message?: string });
    }

    // Step 2: Analyze websites in parallel
    const websiteAnalyses = new Map<string, Awaited<ReturnType<typeof analyzeWebsite>>>();

    const websites = places.map((p) => p.website || null);
    const concurrency = 5;

    for (let i = 0; i < websites.length; i += concurrency) {
      const batch = websites.slice(i, i + concurrency);
      const results = await Promise.all(
        batch.map(async (url) => {
          const analysis = await analyzeWebsite(url);
          return { url, analysis };
        })
      );
      for (const { url, analysis } of results) {
        if (url) websiteAnalyses.set(url, analysis);
      }
    }

    // Step 3: Enrich places into BusinessLead objects
    const businesses = places.map((place) => {
      const websiteUrl = place.website || null;
      const websiteAnalysis = websiteUrl
        ? websiteAnalyses.get(websiteUrl) || null
        : null;
      return enrichBusinessLead(place, websiteAnalysis);
    });

    // Step 4: Calculate stats
    const stats = calculateStats(businesses);

    const response: SearchResponse = {
      businesses,
      stats,
      query: query.trim(),
      searchedAt: new Date().toISOString(),
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("Search error:", error);
    const message =
      error instanceof Error ? error.message : "Error interno del servidor";

    // ── FALLBACK: if no API key, serve demo data ──
    if (message.includes("GOOGLE_PLACES_API_KEY")) {
      try {
        const body = await request.clone().json();
        const demo = generateDemoData(body.query?.trim() || "Madrid");
        return NextResponse.json({ ...demo, demo: true });
      } catch {
        const demo = generateDemoData("Madrid");
        return NextResponse.json({ ...demo, demo: true });
      }
    }

    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/** Build a Google Places-optimized search query */
function buildSearchQuery(query: string, locationType: string): string {
  const normalized = query.toLowerCase().trim();
  switch (locationType) {
    case "city":
      return `negocios en ${normalized}`;
    case "postal":
      return `empresas cerca de código postal ${normalized}`;
    case "province":
      return `negocios en provincia de ${normalized}`;
    case "country":
      return `empresas en ${normalized}`;
    default:
      return `negocios en ${normalized}`;
  }
}

// ─── Demo Data Generator ───
// Realistic sample data so the UI is fully functional without an API key.

function generateDemoData(query: string): SearchResponse {
  const cities: Record<string, string[]> = {
    Madrid: [
      "Calle Gran Vía 42", "Paseo de la Castellana 89",
      "Calle Fuencarral 123", "Calle Serrano 55", "Calle Alcalá 210",
      "Plaza Mayor 3", "Calle Mayor 18", "Calle Preciados 30",
      "Calle Velázquez 75", "Avenida de América 12",
      "Calle Goya 45", "Calle Princesa 67", "Calle Bravo Murillo 88",
      "Calle Orense 10", "Calle Hermosilla 33", "Calle Lagasca 22",
      "Calle Claudio Coello 15", "Calle Jorge Juan 8",
      "Calle Ortega y Gasset 50", "Calle Ayala 40",
    ],
    Barcelona: [
      "Passeig de Gràcia 55", "Rambla Catalunya 78", "Carrer de Balmes 199",
      "Gran Via de les Corts Catalanes 600", "Avinguda Diagonal 400",
      "Carrer de Pau Claris 90", "Via Laietana 35", "Passeig de Sant Joan 25",
      "Carrer de Mallorca 220", "Carrer de València 310",
      "Carrer de Muntaner 180", "Carrer de Tuset 8",
      "Travessera de Gràcia 150", "Carrer de Sants 130",
      "Avinguda del Paral·lel 80", "Carrer de Roger de Llúria 45",
      "Carrer de la Marina 120", "Passeig de Colom 10",
      "Carrer de Casp 90", "Carrer de Còrsega 300",
    ],
    Valencia: [
      "Calle Colón 30", "Calle de la Paz 15", "Gran Vía Marqués del Turia 42",
      "Avenida Blasco Ibáñez 80", "Calle San Vicente 100",
      "Plaza del Ayuntamiento 5", "Calle Ruzafa 33", "Calle Cirilo Amorós 55",
      "Calle Jorge Juan 12", "Avenida del Puerto 73",
      "Calle de Jesús 44", "Calle Sueca 22", "Paseo de la Alameda 30",
      "Calle Quart 19", "Calle Sagunto 88", "Calle Doctor Sumsi 10",
      "Calle del Mar 25", "Avenida del Cid 60",
      "Calle San Vicente Mártir 90", "Calle de Cuba 35",
    ],
    Sevilla: [
      "Avenida de la Constitución 12", "Calle Sierpes 50",
      "Calle Tetuán 30", "Calle Asunción 68", "Calle Luis Montoto 75",
      "Avenida de Kansas City 20", "Plaza Nueva 5", "Calle Feria 45",
      "Calle Betis 12", "Paseo de Cristóbal Colón 18",
      "Calle San Jacinto 40", "Calle Recaredo 25", "Avenida Luis de Morales 33",
      "Calle Rioja 15", "Calle Imagen 8", "Ronda de Triana 55",
      "Calle Torneo 30", "Calle Alfonso XII 22",
      "Alameda de Hércules 42", "Calle José Gestoso 11",
    ],
  };

  const cityNames: Record<string, string> = {
    Madrid: "Madrid", madrid: "Madrid",
    Barcelona: "Barcelona", barcelona: "Barcelona",
    Valencia: "Valencia", valencia: "Valencia",
    Sevilla: "Sevilla", sevilla: "Sevilla",
    Málaga: "Málaga", málaga: "Málaga",
    Bilbao: "Bilbao", bilbao: "Bilbao",
  };

  const normalizedQuery = query.toLowerCase().trim();
  let cityKey = cityNames[query] || cityNames[normalizedQuery];
  if (!cityKey) {
    // Try partial match
    for (const key of Object.keys(cityNames)) {
      if (normalizedQuery.includes(key.toLowerCase())) {
        cityKey = cityNames[key];
        break;
      }
    }
  }
  if (!cityKey) cityKey = "Madrid";

  const addresses = cities[cityKey] || cities["Madrid"];
  const demoPlaces: RawPlace[] = [];

  // Business templates with varied characteristics
  const templates = [
    // ── SIN WEB (hottest leads) ──
    {
      name: `${cityKey} Dental Clinic`,
      types: ["dentist", "doctor", "health"],
      phone: "+34 91 234 56 78",
      rating: 4.7,
      reviews: 89,
      website: null,
      openNow: true,
    },
    {
      name: "Bufete Jurídico Martínez & Asociados",
      types: ["lawyer", "legal"],
      phone: "+34 91 345 67 89",
      rating: 4.3,
      reviews: 34,
      website: null,
      openNow: true,
    },
    {
      name: `Fisioterapia Avanzada ${cityKey}`,
      types: ["physiotherapist", "health"],
      phone: "+34 91 456 78 90",
      rating: 4.9,
      reviews: 156,
      website: null,
      openNow: true,
    },
    {
      name: "Barbería El Corte Moderno",
      types: ["hair_care", "barber", "beauty_salon"],
      phone: "+34 91 567 89 01",
      rating: 4.5,
      reviews: 42,
      website: null,
      openNow: false,
    },
    {
      name: "Inmobiliaria Hábitat Plus",
      types: ["real_estate_agency"],
      phone: "+34 91 678 90 12",
      rating: 3.8,
      reviews: 18,
      website: null,
      openNow: true,
    },
    {
      name: "Gimnasio PowerFit",
      types: ["gym", "fitness_center"],
      phone: "+34 91 789 01 23",
      rating: 4.6,
      reviews: 203,
      website: null,
      openNow: true,
    },
    {
      name: `Restaurante La Abuela ${cityKey}`,
      types: ["restaurant", "food"],
      phone: "+34 91 890 12 34",
      rating: 4.8,
      reviews: 312,
      website: null,
      openNow: true,
    },
    {
      name: "Hotel Boutique Plaza Mayor",
      types: ["hotel", "lodging"],
      phone: "+34 91 901 23 45",
      rating: 4.4,
      reviews: 67,
      website: null,
      openNow: true,
    },
    {
      name: "Clínica Veterinaria Huellas",
      types: ["veterinary_care"],
      phone: "+34 91 012 34 56",
      rating: 4.7,
      reviews: 94,
      website: null,
      openNow: false,
    },
    {
      name: `Supermercado Fresco & Natural ${cityKey}`,
      types: ["supermarket", "store", "retail"],
      phone: "+34 91 123 45 67",
      rating: 3.9,
      reviews: 127,
      website: null,
      openNow: true,
    },
    // ── CON WEB (varying quality) ──
    {
      name: `Taller Mecánico ${cityKey} Motors`,
      types: ["car_repair"],
      phone: "+34 91 234 11 22",
      rating: 4.1,
      reviews: 45,
      website: "https://example-motors.com",
      openNow: true,
    },
    {
      name: "Estudio de Diseño CreativoLab",
      types: ["store"],
      phone: null,
      rating: 4.0,
      reviews: 12,
      website: "https://creativelab-design.studio",
      openNow: false,
    },
    {
      name: `Panadería Artesanal ${cityKey}`,
      types: ["bakery", "food"],
      phone: "+34 91 345 22 33",
      rating: 4.9,
      reviews: 234,
      website: "https://panaderia-artesanal.com",
      openNow: true,
    },
    {
      name: "Pub La Cervecería",
      types: ["bar", "pub"],
      phone: "+34 91 456 33 44",
      rating: 4.2,
      reviews: 78,
      website: "http://pub-lacerveceria.com",
      openNow: true,
    },
    {
      name: "Librería Cervantes",
      types: ["book_store", "store"],
      phone: "+34 91 567 44 55",
      rating: 4.6,
      reviews: 56,
      website: "http://old-http-libreria.info",
      openNow: true,
    },
    {
      name: `Centro de Estética ${cityKey} Belleza`,
      types: ["beauty_salon", "spa"],
      phone: "+34 91 678 55 66",
      rating: 4.3,
      reviews: 89,
      website: "https://estetica-belleza.es",
      openNow: true,
    },
    {
      name: "Farmacia Central 24h",
      types: ["pharmacy", "health"],
      phone: "+34 91 789 66 77",
      rating: 3.5,
      reviews: 23,
      website: "https://farmacia-central.es",
      openNow: true,
    },
    {
      name: `Tienda de Electrónica ${cityKey}Tech`,
      types: ["electronics_store", "store"],
      phone: null,
      rating: 3.2,
      reviews: 8,
      website: "https://citytech-electronics.shop",
      openNow: false,
    },
    {
      name: "Notaría Sánchez & Cía",
      types: ["notary", "legal"],
      phone: "+34 91 890 77 88",
      rating: 4.5,
      reviews: 31,
      website: "https://notaria-sanchez.es",
      openNow: true,
    },
    {
      name: `Cafetería El Rincón de ${cityKey}`,
      types: ["cafe", "food"],
      phone: "+34 91 901 88 99",
      rating: 4.4,
      reviews: 145,
      website: "https://rinconcito-cafe.example.com",
      openNow: true,
    },
  ];

  templates.forEach((tmpl, i) => {
    const address = addresses[i % addresses.length];
    const phoneNumber =
      "international_phone_number" in tmpl && tmpl.phone
        ? tmpl.phone
        : undefined;

    let weekdayText: string[] | undefined;
    if (tmpl.openNow !== undefined) {
      weekdayText = [
        "lunes: 9:00–20:00",
        "martes: 9:00–20:00",
        "miércoles: 9:00–20:00",
        "jueves: 9:00–20:00",
        "viernes: 9:00–20:00",
        "sábado: 10:00–14:00",
        "domingo: Cerrado",
      ];
    }

    demoPlaces.push({
      place_id: `demo-${cityKey.toLowerCase()}-${i}`,
      name: tmpl.name,
      formatted_address: address,
      formatted_phone_number: tmpl.phone || undefined,
      international_phone_number: phoneNumber,
      website: tmpl.website || undefined,
      rating: tmpl.rating,
      user_ratings_total: tmpl.reviews,
      business_status: "OPERATIONAL",
      types: tmpl.types,
      opening_hours: {
        open_now: tmpl.openNow,
        weekday_text: weekdayText,
      },
      geometry: {
        location: { lat: 40.4168 + Math.random() * 0.02, lng: -3.7038 + Math.random() * 0.02 },
      },
    });
  });

  // Generate fake website analyses
  const websiteAnalyses = new Map<string, Awaited<ReturnType<typeof analyzeWebsite>>>();

  const webQualityMap: Record<string, number> = {
    "example-motors.com": 55,
    "creativelab-design.studio": 78,
    "panaderia-artesanal.com": 88,
    "pub-lacerveceria.com": 25,
    "old-http-libreria.info": 12,
    "estetica-belleza.es": 72,
    "farmacia-central.es": 65,
    "citytech-electronics.shop": 35,
    "notaria-sanchez.es": 82,
    "rinconcito-cafe.example.com": 45,
  };

  for (const place of demoPlaces) {
    if (place.website) {
      const domain = new URL(place.website).hostname;
      const qualityScore = webQualityMap[domain] || (40 + Math.floor(Math.random() * 50));

      const isHttps = place.website.startsWith("https://");
      const isResponsive = qualityScore > 30;
      const looksModern = qualityScore > 60;
      const hasErrors = qualityScore < 40;

      websiteAnalyses.set(place.website, {
        url: place.website,
        hasWebsite: true,
        isAccessible: qualityScore > 15,
        hasHttps: isHttps,
        sslValid: isHttps,
        isResponsive,
        looksModern,
        loadTimeMs: 200 + Math.floor(Math.random() * 4500),
        hasErrors,
        statusCode: qualityScore > 15 ? 200 : 500,
        qualityScore,
        checks: [
          { label: "Carga correctamente", passed: qualityScore > 15, detail: qualityScore > 15 ? "HTTP 200" : "Error HTTP 500" },
          { label: "HTTPS", passed: isHttps, detail: isHttps ? "HTTPS activo" : "Sin HTTPS" },
          { label: "Certificado SSL", passed: isHttps, detail: isHttps ? "SSL válido" : "SSL no verificado" },
          { label: "Responsive", passed: isResponsive, detail: isResponsive ? "Viewport meta detectado" : "Sin viewport meta" },
          { label: "Diseño moderno", passed: looksModern, detail: looksModern ? "Tecnologías modernas detectadas" : "Sin indicadores modernos" },
          { label: "Carga rápida", passed: qualityScore > 50, detail: qualityScore > 50 ? "Carga rápida" : "Lenta" },
          { label: "Sin errores visibles", passed: !hasErrors, detail: hasErrors ? "Posibles errores en la página" : "Sin errores detectados" },
        ],
        socialLinks: generateDemoSocialLinks(place.website),
        email: null,
      });
    }
  }

  // Enrich
  const businesses = demoPlaces.map((place) => {
    const websiteUrl = place.website || null;
    const websiteAnalysis = websiteUrl ? websiteAnalyses.get(websiteUrl) || null : null;
    return enrichBusinessLead(place, websiteAnalysis);
  });

  const stats = calculateStats(businesses);

  return {
    businesses,
    stats,
    query,
    searchedAt: new Date().toISOString(),
  };
}

/** Generate realistic demo social links for businesses with websites */
function generateDemoSocialLinks(website: string | undefined): import("@/lib/types").SocialLinks | null {
  if (!website) return null;

  const domain = new URL(website).hostname.replace("www.", "");
  const name = domain.split(".")[0];

  // Assign social presence based on business type / quality
  const hasSocial = Math.random() > 0.35; // 65% chance of having some social
  if (!hasSocial) return null;

  return {
    facebook: Math.random() > 0.4 ? `https://facebook.com/${name}` : null,
    instagram: Math.random() > 0.3 ? `https://instagram.com/${name}` : null,
    linkedin: Math.random() > 0.6 ? `https://linkedin.com/company/${name}` : null,
    tiktok: Math.random() > 0.7 ? `https://tiktok.com/@${name}` : null,
    twitter: Math.random() > 0.65 ? `https://twitter.com/${name}` : null,
    youtube: Math.random() > 0.75 ? `https://youtube.com/@${name}` : null,
  };
}
