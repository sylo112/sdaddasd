// ─── Google Places API Wrapper ───
// Uses the official Google Places API (New) via REST.
// Required env: GOOGLE_PLACES_API_KEY

import type { RawPlace } from "./types";

const API_KEY = process.env.GOOGLE_PLACES_API_KEY || "";
const BASE_URL = "https://places.googleapis.com/v1";

/** Cache to reduce API calls during a session */
const detailsCache = new Map<string, RawPlace>();

/** Headers for Google Places API (New) */
function headers(): HeadersInit {
  return {
    "Content-Type": "application/json",
    "X-Goog-Api-Key": API_KEY,
    "X-Goog-FieldMask":
      "places.id,places.displayName,places.formattedAddress,places.nationalPhoneNumber,places.internationalPhoneNumber,places.websiteUri,places.rating,places.userRatingCount,places.businessStatus,places.priceLevel,places.types,places.regularOpeningHours,places.location,places.photos,places.editorialSummary",
  };
}

/** Search for businesses using Text Search (New) */
export async function searchBusinesses(
  query: string
): Promise<RawPlace[]> {
  if (!API_KEY) {
    throw new Error(
      "GOOGLE_PLACES_API_KEY no está configurada. Añádela a tu archivo .env.local"
    );
  }

  const allPlaces: RawPlace[] = [];

  // Text Search (New) — single request, returns up to 20 results
  const response = await fetch(`${BASE_URL}/places:searchText`, {
    method: "POST",
    headers: {
      ...headers(),
      "X-Goog-FieldMask":
        "places.id,places.displayName",
    },
    body: JSON.stringify({
      textQuery: query,
      maxResultCount: 20,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Google Places API error: ${response.status} ${err}`);
  }

  const data = await response.json();
  const places = (data.places || []) as { id: string }[];

  // Fetch details for each place (batched to respect rate limits)
  const batchSize = 10;
  for (let i = 0; i < places.length; i += batchSize) {
    const batch = places.slice(i, i + batchSize);
    const details = await Promise.all(
      batch.map((p) => getPlaceDetails(p.id))
    );
    const valid = details.filter(
      (d): d is RawPlace => d !== null
    );
    allPlaces.push(...valid);

    // Rate limit pause between batches
    if (i + batchSize < places.length) {
      await new Promise((r) => setTimeout(r, 200));
    }
  }

  return allPlaces;
}

/** Get detailed info for a single place */
export async function getPlaceDetails(
  placeId: string
): Promise<RawPlace | null> {
  if (detailsCache.has(placeId)) {
    return detailsCache.get(placeId)!;
  }

  const response = await fetch(
    `${BASE_URL}/places/${placeId}`,
    {
      method: "GET",
      headers: headers(),
    }
  );

  if (!response.ok) {
    console.warn(`Failed to get details for ${placeId}: ${response.status}`);
    return null;
  }

  const raw = await response.json();

  // Normalize to RawPlace shape
  const place: RawPlace = {
    place_id: raw.id || placeId,
    name: raw.displayName?.text || "Sin nombre",
    formatted_address: raw.formattedAddress || undefined,
    formatted_phone_number: raw.nationalPhoneNumber || undefined,
    international_phone_number:
      raw.internationalPhoneNumber || undefined,
    website: raw.websiteUri || undefined,
    rating: raw.rating ?? undefined,
    user_ratings_total: raw.userRatingCount ?? undefined,
    business_status: raw.businessStatus || undefined,
    price_level: raw.priceLevel
      ? parsePriceLevel(raw.priceLevel)
      : undefined,
    types: raw.types || [],
    opening_hours: raw.regularOpeningHours
      ? {
          open_now: raw.regularOpeningHours.openNow ?? false,
          weekday_text: raw.regularOpeningHours.weekdayDescriptions || [],
        }
      : undefined,
    geometry: raw.location
      ? {
          location: {
            lat: raw.location.latitude,
            lng: raw.location.longitude,
          },
        }
      : undefined,
  };

  detailsCache.set(placeId, place);
  return place;
}

function parsePriceLevel(level: string): number {
  const map: Record<string, number> = {
    PRICE_LEVEL_UNSPECIFIED: 0,
    PRICE_LEVEL_FREE: 0,
    PRICE_LEVEL_INEXPENSIVE: 1,
    PRICE_LEVEL_MODERATE: 2,
    PRICE_LEVEL_EXPENSIVE: 3,
    PRICE_LEVEL_VERY_EXPENSIVE: 4,
  };
  return map[level] ?? 0;
}

/** Check if API key is configured */
export function isApiKeyConfigured(): boolean {
  return API_KEY.length > 0;
}
