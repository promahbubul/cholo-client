"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "@/lib/api";
import type { Payment } from "@/lib/types";
import { PaymentsTable } from "@/components/bookings/PaymentsTable";
import { Pagination } from "@/components/ui/Pagination";
import { PageLoader } from "@/components/ui/Spinner";
import { EmptyState, ErrorState } from "@/components/ui/States";

export default function MyPaymentsPage() {
  const [page, setPage] = useState(1);
  const query = useQuery({
    queryKey: ["my-payments", page],
    queryFn: () => api<Payment[]>(`/payments/my?page=${page}&limit=10`),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold">Payments</h1>
        <p className="text-sm text-gray-500">Every payment attempt, including failed and cancelled ones.</p>
      </div>
      {query.isPending ? (
        <PageLoader label="Loading payments..." />
      ) : query.isError ? (
        <ErrorState message={query.error.message} onRetry={() => query.refetch()} />
      ) : query.data.data.length === 0 ? (
        <EmptyState icon="💳" title="No payments yet" text="When you pay for a booking, it shows up here." />
      ) : (
        <>
          <PaymentsTable payments={query.data.data} />
          <Pagination meta={query.data.meta!} onChange={setPage} />
        </>
      )}
    </div>
  );
}
