/**
 * Canonical site origin for sitemaps, metadata, and JSON-LD.
 * Set `NEXT_PUBLIC_SITE_URL` (e.g. https://yoursite.com or http://localhost:3000).
 */
export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL ?? process.env.SITE_URL ?? "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}
