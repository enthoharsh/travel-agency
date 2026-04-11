import { hasSanityEnv, sanityClient } from "./client";
import { topTripsQuery } from "./queries";

export type TopTrip = { slug: string; title: string };

export async function getTopTrips(): Promise<TopTrip[]> {
  if (!hasSanityEnv || !sanityClient) return [];
  try {
    const data = await sanityClient.fetch<TopTrip[]>(topTripsQuery);
    return data ?? [];
  } catch {
    return [];
  }
}
