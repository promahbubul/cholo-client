import { FeaturedVehicles } from "@/components/home/FeaturedVehicles";
import { Hero } from "@/components/home/Hero";
import { HowItWorks } from "@/components/home/HowItWorks";
import { OwnerCta } from "@/components/home/OwnerCta";

// The home page is a stack of sections; each lives in components/home/
export default function Home() {
  return (
    <main className="flex flex-col">
      <Hero />
      <FeaturedVehicles />
      <HowItWorks />
      <OwnerCta />
    </main>
  );
}
