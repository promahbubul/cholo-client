"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import type { OwnerBalance, Withdrawal } from "@/lib/types";
import { Panel, StatCard, StatGrid } from "@/components/dashboard/StatCard";
import { Pagination } from "@/components/ui/Pagination";
import { PageLoader } from "@/components/ui/Spinner";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { WithdrawForm } from "@/components/withdrawals/WithdrawForm";
import { WithdrawalsTable } from "@/components/withdrawals/WithdrawalsTable";

export default function OwnerEarningsPage() {
  const balance = useQuery({
    queryKey: ["owner-balance"],
    queryFn: () => api<OwnerBalance>("/withdrawals/balance"),
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Earnings</h1>
        <p className="text-sm text-gray-500">
          Money from completed bookings, after Cholo&apos;s commission. Withdraw it to bKash, Nagad or your bank.
        </p>
      </div>

      {balance.isPending ? (
        <PageLoader label="Loading your balance..." />
      ) : balance.isError ? (
        <ErrorState message={balance.error.message} onRetry={() => balance.refetch()} />
      ) : (
        <BalanceView b={balance.data.data} />
      )}

      <History />
    </div>
  );
}

function BalanceView({ b }: { b: OwnerBalance }) {
  return (
    <>
      <StatGrid>
        <StatCard label="Available to withdraw" value={formatPrice(b.available)} tone={b.available > 0 ? "warning" : "default"} />
        <StatCard
          label="Total earned"
          value={formatPrice(b.earned)}
          hint={`Cholo kept ${formatPrice(b.commissionPaid)} in commission`}
        />
        <StatCard label="Pending withdrawal" value={formatPrice(b.pending)} hint={b.pending > 0 ? "Waiting for the admin" : "None"} />
        <StatCard label="Withdrawn" value={formatPrice(b.withdrawn)} hint="Already sent to you" />
      </StatGrid>

      <Panel
        title="Withdraw"
        subtitle={`New bookings: Cholo keeps ${b.commissionPercent}% and you get ${100 - b.commissionPercent}%. Each booking keeps the rate it was made with.`}
      >
        {b.pending > 0 ? (
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
            Your request for {formatPrice(b.pending)} is waiting for the admin. You can ask again once it is handled.
          </p>
        ) : b.available > 0 ? (
          <WithdrawForm amount={b.available} />
        ) : (
          <p className="text-sm text-gray-500">
            Nothing to withdraw yet. A booking&apos;s money is added here when you mark it completed.
          </p>
        )}
      </Panel>
    </>
  );
}

function History() {
  const [page, setPage] = useState(1);
  const query = useQuery({
    queryKey: ["my-withdrawals", page],
    queryFn: () => api<Withdrawal[]>(`/withdrawals/my?page=${page}&limit=10`),
    placeholderData: keepPreviousData,
  });

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold">Withdrawal history</h2>
      {query.isPending ? (
        <PageLoader label="Loading history..." />
      ) : query.isError ? (
        <ErrorState message={query.error.message} onRetry={() => query.refetch()} />
      ) : query.data.data.length === 0 ? (
        <EmptyState icon="🏦" title="No withdrawals yet" text="Your requests and their status will show here." />
      ) : (
        <div className={`flex flex-col gap-4 ${query.isFetching ? "opacity-60" : ""}`}>
          <WithdrawalsTable withdrawals={query.data.data} />
          <Pagination meta={query.data.meta!} onChange={setPage} />
        </div>
      )}
    </section>
  );
}
