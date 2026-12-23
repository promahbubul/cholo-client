"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { api, ApiError } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { Panel } from "@/components/dashboard/StatCard";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PageLoader } from "@/components/ui/Spinner";
import { ErrorState } from "@/components/ui/States";

const MAX_COMMISSION = 50; // same limit as the server (MAX_COMMISSION_PERCENT)
const EXAMPLE_PRICE = 3000;

export default function AdminSettingsPage() {
  const query = useQuery({
    queryKey: ["settings"],
    queryFn: () => api<{ commissionPercent: number }>("/settings"),
  });

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-sm text-gray-500">Rules that apply to the whole site.</p>
      </div>
      {query.isPending ? (
        <PageLoader label="Loading settings..." />
      ) : query.isError ? (
        <ErrorState message={query.error.message} onRetry={() => query.refetch()} />
      ) : (
        <CommissionForm current={query.data.data.commissionPercent} />
      )}
    </div>
  );
}

function CommissionForm({ current }: { current: number }) {
  const queryClient = useQueryClient();
  const [value, setValue] = useState(String(current));
  const [error, setError] = useState("");

  const save = useMutation({
    mutationFn: (commissionPercent: number) => api("/settings", { method: "PATCH", body: { commissionPercent } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
      queryClient.invalidateQueries({ queryKey: ["stats", "admin"] });
    },
    onError: (err) => setError(err instanceof ApiError ? (err.errors?.commissionPercent?.[0] ?? err.message) : "Could not save"),
  });

  const percent = Number(value);
  const valid = value.trim() !== "" && Number.isInteger(percent) && percent >= 0 && percent <= MAX_COMMISSION;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!valid) return setError(`Enter a whole number from 0 to ${MAX_COMMISSION}`);
    setError("");
    if (confirm(`Change the commission from ${current}% to ${percent}%? It applies to new bookings only.`)) save.mutate(percent);
  }

  // Show the effect with an example, so the number is easy to understand
  const exampleCommission = valid ? Math.round((EXAMPLE_PRICE * percent) / 100) : null;

  return (
    <Panel title="Commission" subtitle="Cholo's share of every booking. The owner gets the rest.">
      <form onSubmit={handleSubmit} noValidate className="flex max-w-md flex-col gap-4">
        <Input
          label="Commission (%)"
          name="commissionPercent"
          type="number"
          min={0}
          max={MAX_COMMISSION}
          step={1}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          error={error ? [error] : undefined}
        />
        {exampleCommission !== null && (
          <p className="text-sm text-gray-600">
            On a {formatPrice(EXAMPLE_PRICE)} booking: Cholo keeps {formatPrice(exampleCommission)}, the owner gets{" "}
            {formatPrice(EXAMPLE_PRICE - exampleCommission)}.
          </p>
        )}
        <p className="rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-600">
          Only new bookings use a new rate. Existing bookings keep the rate they were made with, so an owner is
          never paid less than they were shown.
        </p>
        {save.isSuccess && !save.isPending && <p className="text-sm text-emerald-700">Saved.</p>}
        <Button type="submit" loading={save.isPending} disabled={!valid || percent === current} className="self-start">
          Save
        </Button>
      </form>
    </Panel>
  );
}
