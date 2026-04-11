import { HomeContent } from "@/components/home/home-content";
import { getTrips } from "@/lib/sanity/trips";
import { getAllTestimonials } from "@/lib/sanity/testimonials";

export default async function Home() {
  const [trips, testimonials] = await Promise.all([getTrips(), getAllTestimonials()]);

  return <HomeContent trips={trips} sanityTestimonials={testimonials} />;
}
