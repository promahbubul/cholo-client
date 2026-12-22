"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { ContactMessage } from "@/lib/types";
import { CONTACT_SUBJECTS } from "@/lib/validation";
import { StatusTabs } from "@/components/bookings/StatusTabs";
import { Button } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import { PageLoader } from "@/components/ui/Spinner";
import { EmptyState, ErrorState } from "@/components/ui/States";

type Filter = "unread" | "read";
const TABS: { value: Filter | ""; label: string }[] = [
  { value: "unread", label: "Unread" },
  { value: "read", label: "Read" },
  { value: "", label: "All" },
];
const subjectLabel = (value: ContactMessage["subject"]) => CONTACT_SUBJECTS.find((s) => s.value === value)?.label ?? value;

export default function AdminMessagesPage() {
  const [status, setStatus] = useState<Filter | "">("unread");
  const [page, setPage] = useState(1);

  const query = useQuery({
    queryKey: ["admin-messages", status, page],
    queryFn: () => api<ContactMessage[]>(`/contact?page=${page}&limit=10${status ? `&status=${status}` : ""}`),
    placeholderData: keepPreviousData,
  });
  // The server adds the number of unread messages to the page info
  const unread = (query.data?.meta as { unread?: number } | undefined)?.unread;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold">
          Messages {!!unread && <span className="ml-1 rounded-full bg-emerald-600 px-2 py-0.5 align-middle text-sm text-white">{unread} new</span>}
        </h1>
        <p className="text-sm text-gray-500">What people sent from the Contact page. Reply by email.</p>
      </div>

      <StatusTabs
        options={TABS}
        value={status}
        onChange={(s) => {
          setStatus(s);
          setPage(1);
        }}
      />

      {query.isPending ? (
        <PageLoader label="Loading messages..." />
      ) : query.isError ? (
        <ErrorState message={query.error.message} onRetry={() => query.refetch()} />
      ) : query.data.data.length === 0 ? (
        <EmptyState icon="📬" title={status === "unread" ? "Inbox zero" : "No messages"} text={status === "unread" ? "No unread messages. Nice." : "Nothing here yet."} />
      ) : (
        <>
          <ul className={`flex flex-col gap-3 ${query.isFetching ? "opacity-60" : ""}`}>
            {query.data.data.map((m) => (
              <MessageRow key={m._id} message={m} />
            ))}
          </ul>
          <Pagination meta={query.data.meta!} onChange={setPage} />
        </>
      )}
    </div>
  );
}

function MessageRow({ message }: { message: ContactMessage }) {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin-messages"] });

  const toggleRead = useMutation({
    mutationFn: () => api(`/contact/${message._id}`, { method: "PATCH", body: { isRead: !message.isRead } }),
    onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: () => api(`/contact/${message._id}`, { method: "DELETE" }),
    onSuccess: refresh,
  });
  const error = toggleRead.error ?? remove.error;

  return (
    <li className={`flex flex-col gap-3 rounded-2xl border bg-white p-4 ${message.isRead ? "border-gray-200" : "border-emerald-300 shadow-sm"}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-semibold">
            {!message.isRead && <span className="mr-2 inline-block size-2 rounded-full bg-emerald-600 align-middle" aria-label="Unread" />}
            {message.name} <span className="font-normal text-gray-500">· {message.email}</span>
          </p>
          <p className="text-xs text-gray-500">
            {subjectLabel(message.subject)} · {formatDate(message.createdAt)}
          </p>
        </div>
      </div>
      {/* whitespace-pre-line keeps the line breaks the sender typed */}
      <p className="whitespace-pre-line text-sm text-gray-700">{message.message}</p>
      {error && <p className="text-sm text-red-600">{error.message}</p>}
      <div className="flex flex-wrap gap-2">
        <a
          href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${subjectLabel(message.subject)} (Cholo)`)}`}
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
        >
          Reply by email
        </a>
        <Button variant="secondary" className="text-sm" loading={toggleRead.isPending} onClick={() => toggleRead.mutate()}>
          Mark as {message.isRead ? "unread" : "read"}
        </Button>
        <Button
          variant="secondary"
          className="text-sm text-red-600"
          loading={remove.isPending}
          onClick={() => confirm(`Delete the message from ${message.name}?`) && remove.mutate()}
        >
          Delete
        </Button>
      </div>
    </li>
  );
}
