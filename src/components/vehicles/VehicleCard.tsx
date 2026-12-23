import Link from "next/link";
import type { Vehicle } from "@/lib/types";
import { capitalize, formatPrice } from "@/lib/format";
import { VehicleImage } from "./VehicleImage";

// A listing in the style of a rental marketplace: the photo carries the card, and the
// details sit under it on the page background instead of inside a white box.
export function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  // "2 seats" says nothing about a bike, so seats are only shown for cars
  const specs = [
    capitalize(vehicle.type),
    vehicle.type === "car" ? `${vehicle.seats} seats` : null,
    capitalize(vehicle.transmission),
    capitalize(vehicle.fuelType),
  ].filter(Boolean);

  return (
    <Link href={`/vehicles/${vehicle._id}`} className="group flex flex-col gap-3 rounded-xl outline-offset-4">
      <div className="aspect-4/3 overflow-hidden rounded-xl bg-gray-100">
        <VehicleImage
          src={vehicle.images[0]}
          alt={vehicle.title}
          className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>

      <div className="flex flex-col gap-0.5 px-0.5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="truncate font-semibold text-ink">{vehicle.title}</h3>
          {/* Owners often write the year in the title ("Toyota Allion 2017"): do not say it twice */}
          {!vehicle.title.includes(String(vehicle.year)) && (
            <span className="shrink-0 text-sm text-gray-500">{vehicle.year}</span>
          )}
        </div>
        <p className="text-sm text-gray-500">{vehicle.location}</p>
        <p className="text-sm text-gray-500">{specs.join(" · ")}</p>
        <p className="mt-1.5 text-ink">
          <span className="font-semibold">{formatPrice(vehicle.pricePerDay)}</span>
          <span className="text-gray-500"> per day</span>
        </p>
      </div>
    </Link>
  );
}

// Grey boxes in the shape of cards, shown while the list loads
export function VehicleGridSkeleton({ count = 6, gridClass = "sm:grid-cols-2 lg:grid-cols-3" }: { count?: number; gridClass?: string }) {
  return (
    <div className={`grid gap-x-5 gap-y-8 ${gridClass}`} aria-busy="true" aria-label="Loading vehicles">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex animate-pulse flex-col gap-3">
          <div className="aspect-4/3 rounded-xl bg-gray-200" />
          <div className="flex flex-col gap-2 px-0.5">
            <div className="h-4 w-2/3 rounded bg-gray-200" />
            <div className="h-3 w-1/3 rounded bg-gray-200" />
            <div className="h-3 w-1/2 rounded bg-gray-200" />
            <div className="h-4 w-1/4 rounded bg-gray-200" />
          </div>
        </div>
      ))}
    </div>
  );
}
