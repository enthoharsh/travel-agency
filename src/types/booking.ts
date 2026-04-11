export type Traveler = {
  /** Legal name as it should appear on documents. */
  name: string;
  /** Age in years at time of travel. */
  age: number;
  /** Gender for rooming and travel-document purposes. */
  gender: "male" | "female" | "other";
  /** Optional dietary requirements or special needs. */
  notes?: string;
};
