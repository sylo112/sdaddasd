// ─── Website Analysis Engine ───
// Server-side website checker that analyzes:
//   - Accessibility (HTTP status)
//   - HTTPS / SSL
//   - Responsive design indicators
//   - Modern framework signatures
//   - Load performance
//   - Common error patterns

import type { WebsiteAnalysis, WebsiteCheck, SocialLinks } from "./types";

const CHECK_TIMEOUT_MS = 8000;
const SLOW_THRESHOLD_MS = 3000;

/**
 * Analyze a website URL. Returns null if no URL is provided or
 * the site is completely unreachable after retries.
 */
export async function analyzeWebsite(
  url: string | null | undefined
): Promise<WebsiteAnalysis> {
  const checks: WebsiteCheck[] = [];

  // No URL → no website
  if (!url || url.trim().length === 0) {
    return buildResult(null, false, false, 0, checks, null);
  }

  // Normalize URL
  let normalizedUrl = url.trim();
  if (!normalizedUrl.startsWith("http")) {
    normalizedUrl = `https://${normalizedUrl}`;
  }

  // Remove trailing slash for consistency
  normalizedUrl = normalizedUrl.replace(/\/$/, "");

  try {
    // ─── 1. Fetch with timeout ───
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), CHECK_TIMEOUT_MS);

    const startTime = Date.now();
    let response: Response;

    try {
      response = await fetch(normalizedUrl, {
        signal: controller.signal,
        redirect: "follow",
        headers: {
          "User-Agent":
            "Mozilla/5.0 (compatible; LeadFinder/1.0; +https://leadfinder.app)",
          Accept: "text/html,application/xhtml+xml",
        },
      });
    } catch (fetchErr: unknown) {
      clearTimeout(timeout);
      const msg =
        fetchErr instanceof Error ? fetchErr.message : String(fetchErr);
      checks.push({
        label: "Accesible",
        passed: false,
        detail: `No se pudo conectar: ${msg}`,
      });
      return buildResult(normalizedUrl, true, false, 0, checks, null);
    }

    clearTimeout(timeout);
    const loadTimeMs = Date.now() - startTime;

    // ─── 2. Check status code ───
    const statusOk = response.ok;
    checks.push({
      label: "Carga correctamente",
      passed: statusOk,
      detail: statusOk
        ? `HTTP ${response.status}`
        : `Error HTTP ${response.status}`,
    });

    if (!statusOk) {
      return buildResult(
        normalizedUrl,
        true,
        false,
        loadTimeMs,
        checks,
        response.status
      );
    }

    // ─── 3. Check HTTPS ───
    const isHttps = normalizedUrl.startsWith("https://");
    const finalUrlHttps = response.url.startsWith("https://");
    checks.push({
      label: "HTTPS",
      passed: isHttps && finalUrlHttps,
      detail: isHttps ? "HTTPS activo" : "Sin HTTPS",
    });

    // ─── 4. SSL check (inferred from HTTPS + successful connection) ───
    const sslValid = isHttps && response.ok;
    checks.push({
      label: "Certificado SSL",
      passed: sslValid,
      detail: sslValid ? "SSL válido" : "SSL no verificado",
    });

    // ─── 5. Get HTML content ───
    const html = await response.text().catch(() => "");
    const hasContent = html.length > 0;

    // ─── 6. Check responsive design ───
    const isResponsive = checkResponsive(html);
    checks.push({
      label: "Responsive",
      passed: isResponsive,
      detail: isResponsive
        ? "Viewport meta detectado"
        : "Sin viewport meta",
    });

    // ─── 7. Check if it looks modern ───
    const looksModern = checkModern(html);
    checks.push({
      label: "Diseño moderno",
      passed: looksModern,
      detail: looksModern
        ? "Tecnologías modernas detectadas"
        : "Sin indicadores modernos",
    });

    // ─── 8. Check loading speed ───
    const loadsFast = loadTimeMs < SLOW_THRESHOLD_MS;
    checks.push({
      label: "Carga rápida",
      passed: loadsFast,
      detail: loadsFast
        ? `${loadTimeMs}ms`
        : `Lento: ${loadTimeMs}ms`,
    });

    // ─── 9. Check for common errors ───
    const hasErrors = checkErrors(html);
    checks.push({
      label: "Sin errores visibles",
      passed: !hasErrors,
      detail: hasErrors
        ? "Posibles errores en la página"
        : "Sin errores detectados",
    });

    // ─── 10. Extract social media links ───
    const socialLinks = extractSocialLinks(html, normalizedUrl);

    // ─── 10b. Extract email ───
    const email = extractEmail(html);

    // ─── 11. Calculate quality score ───
    const qualityScore = calculateQualityScore(checks, loadTimeMs);

    return {
      url: normalizedUrl,
      hasWebsite: true,
      isAccessible: true,
      hasHttps: isHttps && finalUrlHttps,
      sslValid,
      isResponsive,
      looksModern,
      loadTimeMs,
      hasErrors,
      statusCode: response.status,
      qualityScore,
      checks,
      socialLinks,
      email,
    };
  } catch {
    checks.push({
      label: "Accesible",
      passed: false,
      detail: "Timeout o error de red",
    });
    return buildResult(normalizedUrl, true, false, 0, checks, null);
  }
}

/** Check HTML for responsive design indicators */
function checkResponsive(html: string): boolean {
  const lower = html.toLowerCase();
  // Viewport meta tag
  if (lower.includes('name="viewport"') || lower.includes("name='viewport'")) {
    return true;
  }
  // CSS media queries
  if (lower.includes("@media") && lower.includes("max-width")) return true;
  // Common responsive frameworks
  if (
    lower.includes("bootstrap") ||
    lower.includes("tailwind") ||
    lower.includes("flexbox") ||
    lower.includes("css-grid")
  ) {
    return true;
  }
  return false;
}

/** Check HTML for modern technology indicators */
function checkModern(html: string): boolean {
  const lower = html.toLowerCase();
  const modernSignatures = [
    "next.js",
    "next/",
    "__next",
    "react",
    "vue.js",
    "vue@",
    "svelte",
    "angular",
    "tailwind",
    "tailwindcss",
    "bootstrap 5",
    "chakra",
    "material-ui",
    "mui",
    "shadcn",
    "framer-motion",
    "vercel",
    "netlify",
    "webflow",
    "wix",
    "squarespace",
    "shopify",
    "wordpress",
    "webpack",
    "vite",
    "esbuild",
    "astro",
    "remix",
    "nuxt",
    "gatsby",
    "css-grid",
    "grid-template",
    "flexbox",
    "display:flex",
    "font-awesome",
    "lucide",
    "feather-icons",
  ];

  return modernSignatures.some((sig) => lower.includes(sig));
}

/** Check HTML for visible error patterns */
function checkErrors(html: string): boolean {
  const lower = html.toLowerCase();
  const errorPatterns = [
    "wordpress fatal error",
    "fatal error</",
    "parse error:",
    "syntax error",
    "500 internal server error",
    "database error",
    "error establishing a database connection",
    "404 not found",
    "page not found",
    "nginx error",
    "apache error",
    "exception:",
    "stack trace:",
    "warning:",
    "deprecated:",
    "uncaught error",
  ];

  return errorPatterns.some((pattern) => lower.includes(pattern));
}

/** Calculate a quality score 0-100 based on checks and load time */
function calculateQualityScore(
  checks: WebsiteCheck[],
  loadTimeMs: number
): number {
  const weights: Record<string, number> = {
    "Carga correctamente": 20,
    HTTPS: 15,
    "Certificado SSL": 10,
    Responsive: 20,
    "Diseño moderno": 15,
    "Carga rápida": 10,
    "Sin errores visibles": 10,
  };

  let score = 0;
  for (const check of checks) {
    if (check.passed) {
      score += weights[check.label] || 0;
    }
  }

  // Bonus/malus for load time
  if (loadTimeMs < 1000) score += 5;
  else if (loadTimeMs > 5000) score -= 10;

  return Math.max(0, Math.min(100, score));
}

/** Build a WebsiteAnalysis result */
function buildResult(
  url: string | null,
  hasWebsite: boolean,
  isAccessible: boolean,
  loadTimeMs: number,
  checks: WebsiteCheck[],
  statusCode: number | null
): WebsiteAnalysis {
  return {
    url,
    hasWebsite,
    isAccessible,
    hasHttps: checks.find((c) => c.label === "HTTPS")?.passed ?? false,
    sslValid: checks.find((c) => c.label === "Certificado SSL")?.passed ?? false,
    isResponsive: checks.find((c) => c.label === "Responsive")?.passed ?? false,
    looksModern: checks.find((c) => c.label === "Diseño moderno")?.passed ?? false,
    loadTimeMs: loadTimeMs > 0 ? loadTimeMs : null,
    hasErrors: !(checks.find((c) => c.label === "Sin errores visibles")?.passed ?? true),
    statusCode,
    qualityScore: calculateQualityScore(checks, loadTimeMs),
    checks,
    socialLinks: null,
    email: null,
  };
}

/**
 * Analyze multiple websites in parallel with concurrency control.
 */
export async function analyzeWebsites(
  urls: (string | null | undefined)[]
): Promise<Map<string, WebsiteAnalysis>> {
  const results = new Map<string, WebsiteAnalysis>();
  const concurrency = 5;
  const valid = urls.filter(
    (u): u is string => typeof u === "string" && u.trim().length > 0
  );

  for (let i = 0; i < valid.length; i += concurrency) {
    const batch = valid.slice(i, i + concurrency);
    const analyses = await Promise.all(
      batch.map(async (url) => {
        const analysis = await analyzeWebsite(url);
        return { url, analysis };
      })
    );
    for (const { url, analysis } of analyses) {
      results.set(url, analysis);
    }
    // Brief pause between batches
    if (i + concurrency < valid.length) {
      await new Promise((r) => setTimeout(r, 150));
    }
  }

  return results;
}

/**
 * Extract social media links from HTML content.
 * Scans for Facebook, Instagram, LinkedIn, TikTok, Twitter/X, YouTube.
 */
export function extractSocialLinks(html: string, baseUrl?: string): SocialLinks {
  const links: SocialLinks = {
    facebook: null,
    instagram: null,
    linkedin: null,
    tiktok: null,
    twitter: null,
    youtube: null,
  };

  if (!html || html.length === 0) return links;

  // ── Extract href value from a match ──
  const getUrl = (match: string): string | null => {
    const hrefM = match.match(/href=["']([^"']+)["']/i);
    if (hrefM) return hrefM[1];
    const urlM = match.match(/(https?:\/\/[^\s"'<>]+)/i);
    return urlM ? urlM[1] : null;
  };

  // ── Facebook ──
  const fbMatch = html.match(/<a[^>]*href=["']([^"']*facebook\.com\/[^"']+)["'][^>]*>/i);
  if (fbMatch && !fbMatch[1].includes("share") && !fbMatch[1].includes("sharer")) {
    links.facebook = fbMatch[1].startsWith("http") ? fbMatch[1] : `https://www.facebook.com/${fbMatch[1].split("facebook.com/")[1]?.replace(/^\/+/, "")}`;
  }

  // ── Instagram ──
  const igMatch = html.match(/<a[^>]*href=["']([^"']*instagram\.com\/[^"']+)["'][^>]*>/i);
  if (igMatch) {
    links.instagram = igMatch[1].startsWith("http") ? igMatch[1] : `https://www.instagram.com/${igMatch[1].split("instagram.com/")[1]?.replace(/^\/+/, "")}`;
  }

  // ── LinkedIn ──
  const liMatch = html.match(/<a[^>]*href=["']([^"']*linkedin\.com\/(?:company|in)\/[^"']+)["'][^>]*>/i);
  if (liMatch) {
    links.linkedin = liMatch[1].startsWith("http") ? liMatch[1] : `https://www.linkedin.com/${liMatch[1].split("linkedin.com/")[1]?.replace(/^\/+/, "")}`;
  }

  // ── TikTok ──
  const tkMatch = html.match(/<a[^>]*href=["']([^"']*tiktok\.com\/@[^"']+)["'][^>]*>/i);
  if (tkMatch) {
    links.tiktok = tkMatch[1].startsWith("http") ? tkMatch[1] : `https://www.tiktok.com/@${tkMatch[1].split("tiktok.com/@")[1]?.replace(/^\/+/, "")}`;
  }

  // ── Twitter / X ──
  const twMatch = html.match(/<a[^>]*href=["']([^"']*(?:twitter|x)\.com\/[^"']+)["'][^>]*>/i);
  if (twMatch) {
    const domain = twMatch[1].includes("x.com") ? "x.com" : "twitter.com";
    links.twitter = twMatch[1].startsWith("http") ? twMatch[1] : `https://${domain}/${twMatch[1].split(`${domain}/`)[1]?.replace(/^\/+/, "")}`;
  }

  // ── YouTube ──
  const ytMatch = html.match(/<a[^>]*href=["']([^"']*youtube\.com\/(?:channel\/|@|user\/|c\/)[^"']+)["'][^>]*>/i);
  if (ytMatch) {
    links.youtube = ytMatch[1].startsWith("http") ? ytMatch[1] : `https://www.youtube.com/${ytMatch[1].split("youtube.com/")[1]?.replace(/^\/+/, "")}`;
  }

  // ── Also try meta tags (og:see_also, etc.) ──
  if (!links.facebook) {
    const ogFb = html.match(/<meta[^>]*property=["']og:see_also["'][^>]*content=["']([^"']*facebook[^"']+)["']/i);
    if (ogFb) links.facebook = ogFb[1];
  }

  return links;
}

/**
 * Extract email address from HTML content.
 * Looks for mailto: links and common email patterns.
 */
export function extractEmail(html: string): string | null {
  if (!html) return null;

  // 1. mailto: links
  const mailto = html.match(/mailto:([^"'\s<>]+)/i);
  if (mailto) {
    const email = mailto[1].split("?")[0].trim().toLowerCase();
    if (isValidEmail(email)) return email;
  }

  // 2. Common email patterns in text
  const patterns = [
    /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
  ];
  for (const pattern of patterns) {
    const matches = html.match(pattern);
    if (matches) {
      for (const m of matches) {
        const clean = m.toLowerCase().trim();
        // Filter out common false positives
        if (
          !clean.includes("example.com") &&
          !clean.includes("yourdomain") &&
          !clean.includes("@wordpress") &&
          !clean.includes("@email") &&
          !clean.includes("@domain") &&
          !clean.includes("sentry") &&
          !clean.includes("noreply") &&
          !clean.includes("no-reply") &&
          isValidEmail(clean)
        ) {
          return clean;
        }
      }
    }
  }

  return null;
}

function isValidEmail(email: string): boolean {
  return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email);
}
