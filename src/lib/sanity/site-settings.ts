import type { SiteSettings } from "@/types/site-settings";
import { hasSanityEnv, sanityClient } from "./client";
import { siteSettingsQuery } from "./queries";

type SanitySiteSettings = {
  siteTitle?: string | null;
  logoUrl?: string | null;
  supportEmail?: string | null;
  supportPhone?: string | null;
  addressLine?: string | null;
  instagramUrl?: string | null;
  twitterUrl?: string | null;
  facebookUrl?: string | null;
};

function toSettings(row: SanitySiteSettings | null): SiteSettings | null {
  if (!row) return null;
  return {
    siteTitle: row.siteTitle ?? null,
    logoUrl: row.logoUrl ?? null,
    supportEmail: row.supportEmail ?? null,
    supportPhone: row.supportPhone ?? null,
    addressLine: row.addressLine ?? null,
    instagramUrl: row.instagramUrl ?? null,
    twitterUrl: row.twitterUrl ?? null,
    facebookUrl: row.facebookUrl ?? null,
  };
}

export async function getSiteSettings(): Promise<SiteSettings | null> {
  if (!hasSanityEnv || !sanityClient) {
    return null;
  }
  try {
    const data = await sanityClient.fetch<SanitySiteSettings | null>(siteSettingsQuery);
    return toSettings(data);
  } catch (error) {
    console.error("Failed to fetch site settings from Sanity", error);
    return null;
  }
}
