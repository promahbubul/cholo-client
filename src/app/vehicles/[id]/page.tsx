import Link from "next/link";
import { Suspense } from "react";
import { VehicleDetails } from "@/components/vehicles/VehicleDetails";
import { PageLoader } from "@/components/ui/Spinner";

export default function VehicleDetailsPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6">
      <Link href="/vehicles" className="mb-4 inline-block text-sm text-gray-500 hover:text-gray-800">
        ← All vehicles
      </Link>
      {/* The id comes from the URL, which is only known at request time */}
      <Suspense fallback={<PageLoader label="Loading vehicle..." />}>
        <VehicleDetails />
      </Suspense>
    </main>
  );
}
