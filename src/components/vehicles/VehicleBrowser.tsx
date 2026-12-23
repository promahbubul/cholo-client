"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import type { Vehicle } from "@/lib/types";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { VehicleCard, VehicleGridSkeleton } from "./VehicleCard";
import { VehicleFilters, type Filters } from "./VehicleFilters";

const PAGE_SIZE = "9";

// The URL is the single source of truth for the filters:
//   /vehicles?type=bike&sort=price_asc&page=2
// Changing a filter changes the URL; the URL decides what we fetch.
// So a filtered list can be shared as a link, survives a reload, and the Back button works.
export function VehicleBrowser() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const params = new URLSearchParams(searchParams);
  params.set("limit", PAGE_SIZE);
  const queryString = params.toString();

  // queryKey includes the query string: new filters = a new request, and
  // going back to filters we already saw comes from the cache instantly.
  const { data, isPending, isError, error, refetch, isFetching } = useQuery({
    queryKey: ["vehicles", queryString],
    queryFn: () => api<Vehicle[]>(`/vehicles?${queryString}`),
    placeholderData: keepPreviousData, // keep showing the old page while the next one loads
  });

  function setParams(changes: Filters, keepPage = false) {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    if (!keepPage) next.delete("page"); // new filters → back to page 1
    if (next.get("sort") === "newest") next.delete("sort"); // the default, keep URLs short
    router.push(`/vehicles${next.size ? `?${next}` : ""}`, { scroll: false });
  }

  const current = Object.fromEntries(searchParams);

  return (
    <div className="flex flex-col gap-6">
      {/* key: when the URL changes from outside (Back button), rebuild the form with the new values */}
      <VehicleFilters
        key={searchParams.toString()}
        current={current}
        onApply={(f) => setParams(f)}
        onReset={() => router.push("/vehicles", { scroll: false })}
      />

      {isPending ? (
        <VehicleGridSkeleton />
      ) : isError ? (
        <ErrorState message={error.message} onRetry={() => refetch()} />
      ) : data.data.length === 0 ? (
        <EmptyState
          title="No vehicles found"
          text="Try another city, a wider price range, or clear the filters."
          action={
            <button onClick={() => router.push("/vehicles")} className="font-medium text-emerald-700 hover:underline">
              Clear all filters
            </button>
          }
        />
      ) : (
        <>
          <p className="text-sm text-gray-500">
            {data.meta!.total} vehicle{data.meta!.total === 1 ? "" : "s"} found
            {isFetching && " · updating..."}
          </p>
          {/* Fade the old results a little while the new page loads */}
          <div className={`grid gap-x-5 gap-y-8 transition-opacity sm:grid-cols-2 lg:grid-cols-3 ${isFetching ? "opacity-60" : ""}`}>
            {data.data.map((v) => (
              <VehicleCard key={v._id} vehicle={v} />
            ))}
          </div>
          <Pagination
            meta={data.meta!}
            onChange={(page) => {
              setParams({ page: String(page) }, true);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </>
      )}
    </div>
  );
}
