// ─── Business Lead Finder — Core Types ───

/** Raw business data from Google Places API */
export interface RawPlace {
  place_id: string;
  name: string;
  formatted_address?: string;
  formatted_phone_number?: string;
  international_phone_number?: string;
  website?: string;
  rating?: number;
  user_ratings_total?: number;
  business_status?: string;
  price_level?: number;
  types?: string[];
  opening_hours?: {
    open_now: boolean;
    periods?: PlacePeriod[];
    weekday_text?: string[];
  };
  geometry?: {
    location: { lat: number; lng: number };
  };
  photos?: PlacePhoto[];
  editorial_summary?: { overview: string };
}

interface PlacePeriod {
  open: { day: number; time: string };
  close?: { day: number; time: string };
}

interface PlacePhoto {
  photo_reference: string;
  height: number;
  width: number;
}

/** Main category derived from Google types */
export type BusinessCategory =
  | "restaurant"
  | "clinic"
  | "lawyer"
  | "gym"
  | "hair_salon"
  | "real_estate"
  | "hotel"
  | "bar"
  | "retail"
  | "other";

/** Website analysis result */
export interface WebsiteAnalysis {
  url: string | null;
  hasWebsite: boolean;
  isAccessible: boolean;
  hasHttps: boolean;
  sslValid: boolean;
  isResponsive: boolean;
  looksModern: boolean;
  loadTimeMs: number | null;
  hasErrors: boolean;
  statusCode: number | null;
  qualityScore: number; // 0-100
  checks: WebsiteCheck[];
  socialLinks: SocialLinks | null;
  email: string | null;
}

export interface WebsiteCheck {
  label: string;
  passed: boolean;
  detail: string;
}

/** Contact methods found */
export interface ContactInfo {
  phone: string | null;
  email: string | null;
  website: string | null;
  facebook: string | null;
  instagram: string | null;
  linkedin: string | null;
  whatsapp: string | null;
  tiktok: string | null;
}

/** Social media links extracted from website */
export interface SocialLinks {
  facebook: string | null;
  instagram: string | null;
  linkedin: string | null;
  tiktok: string | null;
  twitter: string | null;
  youtube: string | null;
}

/** Enriched business with analysis */
export interface BusinessLead {
  id: string;
  placeId: string;
  name: string;
  category: BusinessCategory;
  categoryLabel: string;
  address: string;
  phone: string | null;
  email: string | null;
  website: string | null;
  rating: number | null;
  reviewCount: number;
  openingHours: string[] | null;
  openNow: boolean | null;
  mapsUrl: string;
  contactInfo: ContactInfo;
  websiteAnalysis: WebsiteAnalysis | null;
  leadScore: number; // 0-100
  leadScoreBreakdown: LeadScoreBreakdown;
}

export interface LeadScoreBreakdown {
  noWebsite: number;
  goodReviews: number;
  hasPhone: number;
  hasEmail: number;
  webQuality: number;
  presenceBonus: number;
}

/** Search parameters */
export interface SearchParams {
  query: string;
  locationType: "city" | "postal" | "province" | "country";
}

/** Filter state */
export interface FilterState {
  onlyWithoutWebsite: boolean;
  onlyWithWebsite: boolean;
  categories: BusinessCategory[];
  onlyWithEmail: boolean;
  onlyWithPhone: boolean;
  minRating: number | null;
  minLeadScore: number | null;
}

/** Statistics */
export interface SearchStats {
  totalAnalyzed: number;
  withoutWebsite: number;
  withWebsite: number;
  withEmail: number;
  withPhone: number;
  opportunityPercentage: number;
  averageLeadScore: number;
  averageRating: number;
  categoryBreakdown: { category: BusinessCategory; count: number }[];
}

/** Search response */
export interface SearchResponse {
  businesses: BusinessLead[];
  stats: SearchStats | null;
  query: string;
  searchedAt: string;
  demo?: boolean;
}

/** Export format */
export type ExportFormat = "csv" | "excel" | "json";
