"use client";

import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import type { Vehicle } from "@/lib/types";
import type { VehicleFormValues } from "@/lib/vehicleForm";
import { VehicleForm } from "@/components/owner/VehicleForm";

export default function NewVehiclePage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  async function create(values: VehicleFormValues) {
    // No "owner" field: the server takes the owner from the login cookie
    await api<Vehicle>("/vehicles", { method: "POST", body: values });
    await queryClient.invalidateQueries({ queryKey: ["my-vehicles"] });
    await queryClient.invalidateQueries({ queryKey: ["vehicles"] });
    router.push("/dashboard/owner/vehicles");
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <Link href="/dashboard/owner/vehicles" className="text-sm text-gray-500 hover:text-gray-800">
          ← My vehicles
        </Link>
        <h1 className="mt-1 text-2xl font-bold">Add a vehicle</h1>
      </div>
      <VehicleForm submitLabel="Add vehicle" onSubmit={create} />
    </div>
  );
}
