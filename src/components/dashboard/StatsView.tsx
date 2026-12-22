"use client";

import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { api } from "@/lib/api";
import { PageLoader } from "@/components/ui/Spinner";
import { ErrorState } from "@/components/ui/States";
import { WelcomeHeader } from "@/components/layout/WelcomeHeader";

// Shared frame of the three Overview pages: greeting, then load /api/stats/<role>
// and hand the numbers to `children`. Loading and error states live here once.
export function StatsView<T>({ role, text, children }: {
  role: "customer" | "owner" | "admin";
  text: string;
  children: (stats: T) => ReactNode;
}) {
  const query = useQuery({
    queryKey: ["stats", role],
    queryFn: () => api<T>(`/stats/${role}`),
  });

  return (
    <div className="flex flex-col gap-6">
      <WelcomeHeader text={text} />
      {query.isPending ? (
        <PageLoader label="Loading your numbers..." />
      ) : query.isError ? (
        <ErrorState message={query.error.message} onRetry={() => query.refetch()} />
      ) : (
        children(query.data.data)
      )}
    </div>
  );
}
