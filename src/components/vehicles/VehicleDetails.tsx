"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import type { DateRange, Vehicle } from "@/lib/types";
import { capitalize, formatDate, formatPrice } from "@/lib/format";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { PageLoader } from "@/components/ui/Spinner";
import { BookingPanel } from "@/components/bookings/BookingPanel";
import { ImageGallery } from "./ImageGallery";

export function VehicleDetails() {
  const { id } = useParams<{ id: string }>();

  const vehicleQuery = useQuery({
    queryKey: ["vehicle", id],
    queryFn: () => api<Vehicle>(`/vehicles/${id}`),
    // A wrong id will not start working on a retry
    retry: (count, err) => !(err instanceof ApiError && [400, 404].includes(err.status)) && count < 1,
  });
  // Both requests start at the same time; the calendar does not wait for the vehicle
  const bookedQuery = useQuery({
    queryKey: ["booked-dates", id],
    queryFn: () => api<DateRange[]>(`/bookings/vehicle/${id}/booked-dates`),
  });

  if (vehicleQuery.isPending) return <PageLoader label="Loading vehicle..." />;

  if (vehicleQuery.isError) {
    const err = vehicleQuery.error;
    if (err instanceof ApiError && [400, 404].includes(err.status)) {
      return (
        <EmptyState
          icon="🚫"
          title="Vehicle not found"
          text="It may have been removed by its owner."
          action={<Link href="/vehicles" className="font-medium text-emerald-700 hover:underline">Browse other vehicles</Link>}
        />
      );
    }
    return <ErrorState message={err.message} onRetry={() => vehicleQuery.refetch()} />;
  }

  const v = vehicleQuery.data.data;
  const owner = typeof v.owner === "object" ? v.owner : null;
  const specs = [
    ["Type", v.type === "car" ? "Car" : "Bike"],
    ["Brand", v.brand],
    ["Model", v.model],
    ["Year", String(v.year)],
    ["Seats", String(v.seats)],
    ["Gearbox", capitalize(v.transmission)],
    ["Fuel", capitalize(v.fuelType)],
    ["Location", v.location],
  ];
  const upcoming = bookedQuery.data?.data ?? [];

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="flex min-w-0 flex-col gap-6">
        <ImageGallery images={v.images} alt={v.title} />
        <div>
          <h1 className="text-3xl font-bold">{v.title}</h1>
          <p className="mt-1 text-gray-500">📍 {v.location}</p>
        </div>

        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {specs.map(([label, value]) => (
            <div key={label} className="rounded-xl border border-gray-200 bg-white p-3">
              <dt className="text-xs text-gray-500">{label}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>

        {v.description && (
          <section>
            <h2 className="mb-2 text-lg font-semibold">About this vehicle</h2>
            <p className="whitespace-pre-line text-gray-700">{v.description}</p>
          </section>
        )}

        {owner && (
          <section className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4">
            <div className="flex size-11 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-700">
              {owner.name.charAt(0)}
            </div>
            <div>
              <p className="text-xs text-gray-500">Listed by</p>
              <p className="font-medium">{owner.name}</p>
            </div>
          </section>
        )}
      </div>

      {/* Right column: price, dates and booking. Stays in view while scrolling on desktop. */}
      <aside className="flex flex-col gap-4 lg:sticky lg:top-20 lg:self-start">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="mb-4">
            <span className="text-2xl font-bold text-emerald-700">{formatPrice(v.pricePerDay)}</span>
            <span className="text-gray-500"> / day</span>
          </p>
          {!v.isAvailable && (
            <p className="mb-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
              The owner is not taking bookings for this vehicle right now.
            </p>
          )}
          {bookedQuery.isPending ? (
            <PageLoader label="Loading availability..." />
          ) : bookedQuery.isError ? (
            // Without the booked dates we cannot show a safe calendar, so offer a retry
            <ErrorState message="Could not load booked dates." onRetry={() => bookedQuery.refetch()} />
          ) : (
            <BookingPanel vehicle={v} booked={upcoming} />
          )}
          {upcoming.length > 0 && (
            <ul className="mt-4 flex flex-col gap-1 border-t border-gray-100 pt-3 text-sm text-gray-600">
              <li className="font-medium text-gray-800">Already booked</li>
              {upcoming.map((r) => (
                <li key={r.startDate}>
                  {formatDate(r.startDate)}
                  {r.endDate !== r.startDate && ` – ${formatDate(r.endDate)}`}
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
