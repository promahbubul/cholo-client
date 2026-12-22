import { FeaturedVehicles } from "@/components/home/FeaturedVehicles";
import { Hero } from "@/components/home/Hero";

// The home page is a stack of sections; each lives in components/home/
export default function Home() {
  return (
    <main className="flex flex-col">
      <Hero />
      <FeaturedVehicles />
    </main>
  );
}
