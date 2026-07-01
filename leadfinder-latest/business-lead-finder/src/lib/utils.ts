import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format a number with locale separators */
export function formatNumber(n: number): string {
  return new Intl.NumberFormat("es-ES").format(n);
}

/** Format a phone number to readable format */
export function formatPhone(phone: string | null): string | null {
  if (!phone) return null;
  return phone.replace(/^\+34\s?/, "").trim();
}

/** Truncate text with ellipsis */
export function truncate(text: string, max: number): string {
  return text.length > max ? text.slice(0, max) + "…" : text;
}

/** Generate a color based on score (green → yellow → red) */
export function scoreColor(score: number): string {
  if (score >= 80) return "text-emerald-400";
  if (score >= 60) return "text-yellow-400";
  if (score >= 40) return "text-orange-400";
  return "text-red-400";
}

/** Generate background color based on score */
export function scoreBgColor(score: number): string {
  if (score >= 80) return "bg-emerald-500/10 text-emerald-400";
  if (score >= 60) return "bg-yellow-500/10 text-yellow-400";
  if (score >= 40) return "bg-orange-500/10 text-orange-400";
  return "bg-red-500/10 text-red-400";
}

/** Generate a Google Maps URL for a place */
export function googleMapsUrl(
  placeId: string,
  name?: string,
  address?: string
): string {
  const query = name && address ? encodeURIComponent(`${name} ${address}`) : placeId;
  return `https://www.google.com/maps/place/?q=place_id:${placeId}`;
}

/** Clamp a number between min and max */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** Calculate percentage */
export function percentage(part: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((part / total) * 100);
}

/** Delay helper */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Format an ISO date to a readable string */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
