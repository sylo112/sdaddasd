// ─── Lead Scoring Algorithm ───
// Scores businesses 0-100 based on how likely they are to need
// web development services. Higher score = hotter lead.

import type {
  BusinessLead,
  LeadScoreBreakdown,
  RawPlace,
  WebsiteAnalysis,
  BusinessCategory,
  ContactInfo,
} from "./types";
import { googleMapsUrl } from "./utils";

/**
 * Calculate a lead score for a business.
 *
 * Scoring factors:
 *   - No website → +40 (biggest opportunity)
 *   - Has website but poor quality → up to +25
 *   - Good reviews → +10 (established business with budget)
 *   - Has phone → +10 (easy to contact)
 *   - Has email → +5
 *   - Bad/average reviews → +5 (might need rebranding)
 *   - Has social media presence → -5 (already digitally active, less urgent)
 */
export function calculateLeadScore(
  websiteAnalysis: WebsiteAnalysis | null,
  place: RawPlace
): { score: number; breakdown: LeadScoreBreakdown } {
  const breakdown: LeadScoreBreakdown = {
    noWebsite: 0,
    goodReviews: 0,
    hasPhone: 0,
    hasEmail: 0,
    webQuality: 0,
    presenceBonus: 0,
  };

  // ─── Website-related scoring ───
  if (!websiteAnalysis?.hasWebsite) {
    // No website — hottest lead
    breakdown.noWebsite = 40;
  } else if (!websiteAnalysis.isAccessible) {
    // Has URL but broken — also very hot
    breakdown.noWebsite = 35;
  } else {
    // Has website — score based on quality (inverse: worse = better lead)
    const quality = websiteAnalysis.qualityScore;
    if (quality < 30) breakdown.webQuality = 25;
    else if (quality < 50) breakdown.webQuality = 18;
    else if (quality < 70) breakdown.webQuality = 10;
    else if (quality < 85) breakdown.webQuality = 5;
    // High quality site → not a good lead for web dev
  }

  // ─── Review-based scoring ───
  const rating = place.rating ?? 0;
  const reviewCount = place.user_ratings_total ?? 0;

  if (rating >= 4.0 && reviewCount >= 10) {
    // Well-reviewed → established, likely has budget
    breakdown.goodReviews = 10;
  } else if (rating > 0 && rating < 3.5 && reviewCount > 0) {
    // Poor reviews → might want rebranding
    breakdown.goodReviews = 5;
  }
  // Low review count + no rating → harder to qualify, no bonus

  // ─── Contact availability ───
  if (place.formatted_phone_number || place.international_phone_number) {
    breakdown.hasPhone = 10;
  }

  // Google Places doesn't directly provide email, but if we detected it elsewhere
  // This will be added during enrichment if email is found via website scraping.

  // ─── Digital presence ───
  if (websiteAnalysis?.hasWebsite && websiteAnalysis.qualityScore >= 85) {
    // Very good website — less likely to need our services
    breakdown.presenceBonus = -10;
  }

  // Calculate total
  let score = Object.values(breakdown).reduce((sum, v) => sum + v, 0);

  // Clamp to 0-100
  score = Math.max(0, Math.min(100, score));

  return { score, breakdown };
}

/** Map Google Places types to our simplified categories */
export function mapCategory(types: string[] = []): {
  category: BusinessCategory;
  label: string;
} {
  const typeSet = new Set(types.map((t) => t.toLowerCase()));

  // Check in priority order
  const categoryMap: [BusinessCategory, string, string[]][] = [
    [
      "restaurant",
      "Restaurante",
      [
        "restaurant",
        "food",
        "cafe",
        "bakery",
        "meal_takeaway",
        "meal_delivery",
      ],
    ],
    [
      "clinic",
      "Clínica / Salud",
      [
        "doctor",
        "dentist",
        "hospital",
        "physiotherapist",
        "pharmacy",
        "health",
        "veterinary_care",
        "medical",
      ],
    ],
    [
      "lawyer",
      "Abogado / Legal",
      ["lawyer", "legal", "law_firm", "notary"],
    ],
    [
      "gym",
      "Gimnasio",
      ["gym", "fitness_center", "health_club", "sports"],
    ],
    [
      "hair_salon",
      "Peluquería / Estética",
      [
        "hair_care",
        "hair_salon",
        "beauty_salon",
        "spa",
        "barber",
        "nails",
      ],
    ],
    [
      "real_estate",
      "Inmobiliaria",
      [
        "real_estate_agency",
        "real_estate",
        "property",
        "housing",
      ],
    ],
    [
      "hotel",
      "Hotel",
      ["hotel", "lodging", "motel", "hostel", "bed_and_breakfast"],
    ],
    [
      "bar",
      "Bar",
      ["bar", "pub", "night_club", "nightclub"],
    ],
    [
      "retail",
      "Tienda / Comercio",
      [
        "store",
        "shop",
        "retail",
        "supermarket",
        "clothing",
        "electronics",
        "furniture",
        "hardware",
        "book_store",
        "shopping",
        "market",
      ],
    ],
  ];

  for (const [cat, label, keywords] of categoryMap) {
    if (keywords.some((k) => typeSet.has(k))) {
      return { category: cat, label };
    }
  }

  return { category: "other", label: "Otro" };
}

/** Enrich a raw place with all analysis */
export function enrichBusinessLead(
  place: RawPlace,
  websiteAnalysis: WebsiteAnalysis | null
): BusinessLead {
  const cat = mapCategory(place.types);
  const { score, breakdown } = calculateLeadScore(websiteAnalysis, place);

  // Build contact info
  const contactInfo: ContactInfo = {
    phone:
      place.formatted_phone_number ||
      place.international_phone_number ||
      null,
    email: websiteAnalysis?.email || null,
    website: place.website || websiteAnalysis?.url || null,
    facebook: websiteAnalysis?.socialLinks?.facebook || null,
    instagram: websiteAnalysis?.socialLinks?.instagram || null,
    linkedin: websiteAnalysis?.socialLinks?.linkedin || null,
    whatsapp: place.formatted_phone_number
      ? `https://wa.me/${place.formatted_phone_number.replace(/\D/g, "")}`
      : null,
    tiktok: websiteAnalysis?.socialLinks?.tiktok || null,
  };

  return {
    id: place.place_id,
    placeId: place.place_id,
    name: place.name,
    category: cat.category,
    categoryLabel: cat.label,
    address: place.formatted_address || "Dirección no disponible",
    phone: contactInfo.phone,
    email: contactInfo.email,
    website: contactInfo.website,
    rating: place.rating ?? null,
    reviewCount: place.user_ratings_total ?? 0,
    openingHours: place.opening_hours?.weekday_text || null,
    openNow: place.opening_hours?.open_now ?? null,
    mapsUrl: googleMapsUrl(
      place.place_id,
      place.name,
      place.formatted_address
    ),
    contactInfo,
    websiteAnalysis,
    leadScore: score,
    leadScoreBreakdown: breakdown,
  };
}
