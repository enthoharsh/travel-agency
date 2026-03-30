import { HomeContent } from "@/components/home/home-content";
import { getTrips } from "@/lib/sanity/trips";

export default async function Home() {
  const trips = await getTrips();

  return <HomeContent trips={trips} />;
}
