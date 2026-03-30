import { createClient } from "@sanity/client";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;

export const hasSanityEnv = Boolean(projectId && dataset);

export const sanityClient = hasSanityEnv
  ? createClient({
      projectId,
      dataset,
      apiVersion: "2026-03-26",
      useCdn: true,
      token: process.env.SANITY_API_READ_TOKEN,
    })
  : null;
