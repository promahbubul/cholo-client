"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import type { Vehicle } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { PageLoader } from "@/components/ui/Spinner";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { VehicleImage } from "@/components/vehicles/VehicleImage";

export default function MyVehiclesPage() {
  const query = useQuery({
    queryKey: ["my-vehicles"],
    queryFn: () => api<Vehicle[]>("/vehicles/mine"),
  });

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">My vehicles</h1>
          <p className="text-sm text-gray-500">Add, edit, hide or remove the vehicles you rent out.</p>
        </div>
        <Link href="/dashboard/owner/vehicles/new" className="rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white hover:bg-emerald-700">
          + Add vehicle
        </Link>
      </div>

      {query.isPending ? (
        <PageLoader label="Loading your vehicles..." />
      ) : query.isError ? (
        <ErrorState message={query.error.message} onRetry={() => query.refetch()} />
      ) : query.data.data.length === 0 ? (
        <EmptyState
          icon="🚗"
          title="No vehicles yet"
          text="Add your first car or bike, and customers can start booking it."
          action={<Link href="/dashboard/owner/vehicles/new" className="font-medium text-emerald-700 hover:underline">Add a vehicle</Link>}
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {query.data.data.map((v) => (
            <VehicleRow key={v._id} vehicle={v} />
          ))}
        </ul>
      )}
    </div>
  );
}

function VehicleRow({ vehicle }: { vehicle: Vehicle }) {
  const queryClient = useQueryClient();
  // Public lists and this vehicle's page change too, so refresh them as well
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["my-vehicles"] }),
      queryClient.invalidateQueries({ queryKey: ["vehicles"] }),
      queryClient.invalidateQueries({ queryKey: ["vehicle", vehicle._id] }),
    ]);

  const toggle = useMutation({
    mutationFn: () => api(`/vehicles/${vehicle._id}`, { method: "PATCH", body: { isAvailable: !vehicle.isAvailable } }),
    onSuccess: refresh,
  });
  // The server refuses to delete a vehicle with upcoming bookings; its message is shown below
  const remove = useMutation({
    mutationFn: () => api(`/vehicles/${vehicle._id}`, { method: "DELETE" }),
    onSuccess: refresh,
  });
  const error = toggle.error ?? remove.error;

  return (
    <li className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center">
      <div className="h-24 w-full shrink-0 overflow-hidden rounded-xl bg-gray-100 sm:w-36">
        <VehicleImage src={vehicle.images[0]} alt={vehicle.title} className="size-full object-cover" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Link href={`/vehicles/${vehicle._id}`} className="font-semibold hover:text-emerald-700">
            {vehicle.title}
          </Link>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${vehicle.isAvailable ? "bg-emerald-100 text-emerald-800" : "bg-gray-100 text-gray-500"}`}>
            {vehicle.isAvailable ? "Listed" : "Hidden"}
          </span>
        </div>
        <p className="text-sm text-gray-500">
          📍 {vehicle.location} · {vehicle.type === "car" ? "Car" : "Bike"} · {vehicle.seats} seats
        </p>
        <p className="font-bold text-emerald-700">{formatPrice(vehicle.pricePerDay)} / day</p>
        {error && <p className="mt-1 text-sm text-red-600">{error.message}</p>}
      </div>
      <div className="flex flex-wrap gap-2 sm:flex-col">
        <Link href={`/dashboard/owner/vehicles/${vehicle._id}/edit`} className="rounded-lg border border-gray-300 px-4 py-2 text-center font-medium hover:bg-gray-50">
          Edit
        </Link>
        <Button variant="secondary" loading={toggle.isPending} onClick={() => toggle.mutate()}>
          {vehicle.isAvailable ? "Hide" : "Show"}
        </Button>
        <Button
          variant="secondary"
          className="text-red-600"
          loading={remove.isPending}
          onClick={() => confirm(`Delete "${vehicle.title}"? This cannot be undone.`) && remove.mutate()}
        >
          Delete
        </Button>
      </div>
    </li>
  );
}
