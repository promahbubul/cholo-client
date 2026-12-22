import Link from "next/link";
import type { Vehicle } from "@/lib/types";
import { capitalize, formatPrice } from "@/lib/format";
import { VehicleImage } from "./VehicleImage";

export function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  return (
    <Link
      href={`/vehicles/${vehicle._id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative aspect-4/3 bg-gray-100">
        <VehicleImage src={vehicle.images[0]} alt={vehicle.title} className="size-full object-cover" />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium">
          {vehicle.type === "car" ? "🚗 Car" : "🏍️ Bike"}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="font-semibold group-hover:text-emerald-700">{vehicle.title}</h3>
        <p className="text-sm text-gray-500">📍 {vehicle.location}</p>
        <p className="text-xs text-gray-500">
          {vehicle.seats} seats · {capitalize(vehicle.transmission)} · {capitalize(vehicle.fuelType)}
        </p>
        <p className="mt-auto pt-2">
          <span className="text-lg font-bold text-emerald-700">{formatPrice(vehicle.pricePerDay)}</span>
          <span className="text-sm text-gray-500"> / day</span>
        </p>
      </div>
    </Link>
  );
}

// Grey boxes in the shape of cards, shown while the list loads
export function VehicleGridSkeleton({ count = 6, gridClass = "sm:grid-cols-2 lg:grid-cols-3" }: { count?: number; gridClass?: string }) {
  return (
    <div className={`grid gap-5 ${gridClass}`} aria-busy="true" aria-label="Loading vehicles">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="animate-pulse overflow-hidden rounded-2xl border border-gray-200 bg-white">
          <div className="aspect-4/3 bg-gray-200" />
          <div className="flex flex-col gap-2 p-4">
            <div className="h-4 w-2/3 rounded bg-gray-200" />
            <div className="h-3 w-1/3 rounded bg-gray-200" />
            <div className="h-5 w-1/4 rounded bg-gray-200" />
          </div>
        </div>
      ))}
    </div>
  );
}
