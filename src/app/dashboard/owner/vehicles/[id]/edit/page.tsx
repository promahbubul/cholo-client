"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import type { Vehicle } from "@/lib/types";
import type { VehicleFormValues } from "@/lib/vehicleForm";
import { VehicleForm } from "@/components/owner/VehicleForm";
import { PageLoader } from "@/components/ui/Spinner";
import { EmptyState, ErrorState } from "@/components/ui/States";

export default function EditVehiclePage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["vehicle", id],
    queryFn: () => api<Vehicle>(`/vehicles/${id}`),
  });

  async function save(values: VehicleFormValues) {
    // The server checks again that this vehicle belongs to the logged-in owner
    await api<Vehicle>(`/vehicles/${id}`, { method: "PATCH", body: values });
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["my-vehicles"] }),
      queryClient.invalidateQueries({ queryKey: ["vehicles"] }),
      queryClient.invalidateQueries({ queryKey: ["vehicle", id] }),
    ]);
    router.push("/dashboard/owner/vehicles");
  }

  if (query.isPending) return <PageLoader label="Loading vehicle..." />;
  if (query.isError) return <ErrorState message={query.error.message} onRetry={() => query.refetch()} />;

  const vehicle = query.data.data;
  const ownerId = typeof vehicle.owner === "object" ? vehicle.owner._id : vehicle.owner;
  // Only a UI hint: the PATCH would be refused by the server anyway
  if (ownerId !== user?.id) {
    return <EmptyState icon="🚫" title="This is not your vehicle" text="You can only edit vehicles you listed." />;
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <Link href="/dashboard/owner/vehicles" className="text-sm text-gray-500 hover:text-gray-800">
          ← My vehicles
        </Link>
        <h1 className="mt-1 text-2xl font-bold">Edit {vehicle.title}</h1>
      </div>
      <VehicleForm initial={vehicle} submitLabel="Save changes" onSubmit={save} />
    </div>
  );
}
