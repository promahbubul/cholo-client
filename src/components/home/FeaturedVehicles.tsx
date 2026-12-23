"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api";
import type { Vehicle, VehicleType } from "@/lib/types";
import { StatusTabs } from "@/components/bookings/StatusTabs";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { VehicleCard, VehicleGridSkeleton } from "@/components/vehicles/VehicleCard";
import { SectionHeading } from "./SectionHeading";

const TABS: { value: VehicleType | ""; label: string }[] = [
  { value: "", label: "All" },
  { value: "car", label: "Cars" },
  { value: "bike", label: "Bikes" },
];
const GRID = "sm:grid-cols-2 lg:grid-cols-4";

// Section 2: the newest vehicles, live from the API, with Car / Bike tabs
export function FeaturedVehicles() {
  const [type, setType] = useState<VehicleType | "">("");

  // Same endpoint as the Vehicles page, so the server still does the filtering and sorting
  const query = useQuery({
    queryKey: ["vehicles", "featured", type],
    queryFn: () => api<Vehicle[]>(`/vehicles?limit=4&sort=newest${type ? `&type=${type}` : ""}`),
  });

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 pt-20">
      <SectionHeading
        eyebrow="Fresh on Cholo"
        title="Ready when you are"
        text="The latest cars and bikes our owners have listed. Every price is per day, everything included."
        action={
          <Link href={`/vehicles${type ? `?type=${type}` : ""}`} className="group flex items-center gap-1 whitespace-nowrap font-semibold text-emerald-700">
            See all {type ? `${type}s` : "vehicles"} <span className="transition group-hover:translate-x-1">→</span>
          </Link>
        }
      />
      <StatusTabs options={TABS} value={type} onChange={setType} />

      {query.isPending ? (
        <VehicleGridSkeleton count={4} gridClass={GRID} />
      ) : query.isError ? (
        <ErrorState message={query.error.message} onRetry={() => query.refetch()} />
      ) : query.data.data.length === 0 ? (
        <EmptyState icon="🚘" title="Nothing listed yet" text="Check back soon, owners are adding vehicles." />
      ) : (
        <div className={`grid gap-x-5 gap-y-8 ${GRID}`}>
          {query.data.data.map((v) => (
            <VehicleCard key={v._id} vehicle={v} />
          ))}
        </div>
      )}
    </section>
  );
}
