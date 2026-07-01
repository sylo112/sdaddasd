// ─── Statistics & Filter Utilities ───

import type {
  BusinessLead,
  SearchStats,
  FilterState,
  BusinessCategory,
} from "./types";
import { percentage } from "./utils";

/** Calculate search statistics from results */
export function calculateStats(businesses: BusinessLead[]): SearchStats {
  const withoutWebsite = businesses.filter(
    (b) => !b.websiteAnalysis?.hasWebsite
  ).length;
  const withWebsite = businesses.filter(
    (b) => b.websiteAnalysis?.hasWebsite
  ).length;
  const withEmail = businesses.filter((b) => !!b.email).length;
  const withPhone = businesses.filter((b) => !!b.phone).length;

  const opportunityPercentage = percentage(
    withoutWebsite,
    businesses.length
  );

  const avgLeadScore =
    businesses.length > 0
      ? Math.round(
          businesses.reduce((s, b) => s + b.leadScore, 0) /
            businesses.length
        )
      : 0;

  const rated = businesses.filter((b) => b.rating !== null);
  const avgRating =
    rated.length > 0
      ? parseFloat(
          (
            rated.reduce((s, b) => s + (b.rating ?? 0), 0) /
            rated.length
          ).toFixed(1)
        )
      : 0;

  // Category breakdown
  const catCounts = new Map<BusinessCategory, number>();
  for (const b of businesses) {
    catCounts.set(b.category, (catCounts.get(b.category) || 0) + 1);
  }
  const categoryBreakdown = Array.from(catCounts.entries()).map(
    ([category, count]) => ({ category, count })
  );

  return {
    totalAnalyzed: businesses.length,
    withoutWebsite,
    withWebsite,
    withEmail,
    withPhone,
    opportunityPercentage,
    averageLeadScore: avgLeadScore,
    averageRating: avgRating,
    categoryBreakdown,
  };
}

/** Apply filters to a list of businesses */
export function applyFilters(
  businesses: BusinessLead[],
  filters: FilterState
): BusinessLead[] {
  return businesses.filter((b) => {
    // No website filter
    if (
      filters.onlyWithoutWebsite &&
      b.websiteAnalysis?.hasWebsite
    ) {
      return false;
    }

    // Has website filter
    if (
      filters.onlyWithWebsite &&
      !b.websiteAnalysis?.hasWebsite
    ) {
      return false;
    }

    // Category filter
    if (
      filters.categories.length > 0 &&
      !filters.categories.includes(b.category)
    ) {
      return false;
    }

    // Email filter
    if (filters.onlyWithEmail && !b.email) {
      return false;
    }

    // Phone filter
    if (filters.onlyWithPhone && !b.phone) {
      return false;
    }

    // Min rating
    if (
      filters.minRating !== null &&
      (b.rating === null || b.rating < filters.minRating)
    ) {
      return false;
    }

    // Min lead score
    if (
      filters.minLeadScore !== null &&
      b.leadScore < filters.minLeadScore
    ) {
      return false;
    }

    return true;
  });
}

/** Sort businesses by lead score (highest first) — "opportunity" mode */
export function sortByOpportunity(
  businesses: BusinessLead[]
): BusinessLead[] {
  return [...businesses].sort((a, b) => {
    // Primary: no website first
    const aNoWeb = a.websiteAnalysis?.hasWebsite ? 1 : 0;
    const bNoWeb = b.websiteAnalysis?.hasWebsite ? 1 : 0;
    if (aNoWeb !== bNoWeb) return aNoWeb - bNoWeb;

    // Secondary: lead score
    return b.leadScore - a.leadScore;
  });
}

/** Category filter options */
export const CATEGORY_OPTIONS: {
  value: BusinessCategory;
  label: string;
  icon: string;
}[] = [
  { value: "restaurant", label: "Restaurantes", icon: "🍽️" },
  { value: "clinic", label: "Clínicas", icon: "🏥" },
  { value: "lawyer", label: "Abogados", icon: "⚖️" },
  { value: "gym", label: "Gimnasios", icon: "🏋️" },
  { value: "hair_salon", label: "Peluquerías", icon: "💇" },
  { value: "real_estate", label: "Inmobiliarias", icon: "🏠" },
  { value: "hotel", label: "Hoteles", icon: "🏨" },
  { value: "bar", label: "Bares", icon: "🍺" },
  { value: "retail", label: "Tiendas", icon: "🛍️" },
  { value: "other", label: "Otros", icon: "📌" },
];
