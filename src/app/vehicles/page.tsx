import type { Metadata } from "next";
import { Suspense } from "react";
import { VehicleBrowser } from "@/components/vehicles/VehicleBrowser";
import { VehicleGridSkeleton } from "@/components/vehicles/VehicleCard";

export const metadata: Metadata = { title: "Browse vehicles | Cholo" };

export default function VehiclesPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-bold">Find your ride</h1>
      <p className="mb-6 mt-1 text-gray-500">Cars and bikes from trusted local owners across Bangladesh.</p>
      {/* VehicleBrowser reads the URL's search params, so it sits inside Suspense */}
      <Suspense fallback={<VehicleGridSkeleton />}>
        <VehicleBrowser />
      </Suspense>
    </main>
  );
}
