"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useDebounced } from "@/hooks/useDebounced";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { AdminUser, Role } from "@/lib/types";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import { PageLoader } from "@/components/ui/Spinner";
import { EmptyState, ErrorState } from "@/components/ui/States";

const ROLES: Role[] = ["customer", "owner", "admin"];
const selectClass = "rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500";

export default function AdminUsersPage() {
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<Role | "">("");
  const [status, setStatus] = useState<"" | "active" | "blocked">("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounced(search.trim());

  // The server does the searching and filtering; we only build the query string
  const params = new URLSearchParams({ page: String(page), limit: "10" });
  if (debouncedSearch) params.set("search", debouncedSearch);
  if (role) params.set("role", role);
  if (status) params.set("status", status);

  const query = useQuery({
    queryKey: ["admin-users", params.toString()],
    queryFn: () => api<AdminUser[]>(`/users?${params}`),
    placeholderData: keepPreviousData, // keep the old rows on screen while the next page loads
  });

  // Any filter change starts again from page 1
  function changeFilter(apply: () => void) {
    apply();
    setPage(1);
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold">Users</h1>
        <p className="text-sm text-gray-500">Search people, change their role, or block an account.</p>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="search"
          value={search}
          onChange={(e) => changeFilter(() => setSearch(e.target.value))}
          placeholder="Search by name or email"
          aria-label="Search users"
          className={`${selectClass} flex-1`}
        />
        <select value={role} onChange={(e) => changeFilter(() => setRole(e.target.value as Role | ""))} aria-label="Filter by role" className={selectClass}>
          <option value="">All roles</option>
          {ROLES.map((r) => (
            <option key={r} value={r} className="capitalize">
              {r}
            </option>
          ))}
        </select>
        <select value={status} onChange={(e) => changeFilter(() => setStatus(e.target.value as typeof status))} aria-label="Filter by status" className={selectClass}>
          <option value="">Active and blocked</option>
          <option value="active">Active only</option>
          <option value="blocked">Blocked only</option>
        </select>
      </div>

      {query.isPending ? (
        <PageLoader label="Loading users..." />
      ) : query.isError ? (
        <ErrorState message={query.error.message} onRetry={() => query.refetch()} />
      ) : query.data.data.length === 0 ? (
        <EmptyState icon="👥" title="No users found" text="Try another name, or clear the filters." />
      ) : (
        <>
          <p className="text-sm text-gray-500">{query.data.meta!.total} users</p>
          <div className={`overflow-x-auto rounded-2xl border border-gray-200 bg-white ${query.isFetching ? "opacity-60" : ""}`}>
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3 font-medium">User</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Sign-in</th>
                  <th className="px-4 py-3 font-medium">Joined</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {query.data.data.map((u) => (
                  <UserRow key={u._id} user={u} />
                ))}
              </tbody>
            </table>
          </div>
          <Pagination meta={query.data.meta!} onChange={setPage} />
        </>
      )}
    </div>
  );
}

function UserRow({ user }: { user: AdminUser }) {
  const queryClient = useQueryClient();
  const { user: me } = useAuth();
  const isMe = me?.id === user._id;
  // Nobody changes their own account or another admin's. The server refuses both;
  // here we only disable the controls so nobody clicks a button that must fail.
  const locked = isMe || user.role === "admin";

  const update = useMutation({
    mutationFn: (change: { role: Role } | { isBlocked: boolean }) =>
      api(`/users/${user._id}/${"role" in change ? "role" : "block"}`, { method: "PATCH", body: change }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      queryClient.invalidateQueries({ queryKey: ["stats", "admin"] }); // the user counts changed
    },
  });

  function changeRole(role: Role) {
    if (confirm(`Make ${user.name} ${role === "admin" ? "an admin" : `a ${role}`}?`)) update.mutate({ role });
  }

  function toggleBlock() {
    const action = user.isBlocked ? "Unblock" : "Block";
    if (confirm(`${action} ${user.name}?${user.isBlocked ? "" : " They will be logged out and cannot log in."}`)) {
      update.mutate({ isBlocked: !user.isBlocked });
    }
  }

  return (
    <tr className="align-middle">
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <Avatar name={user.name} photo={user.photo} />
          <div className="min-w-0">
            <p className="font-medium">
              {user.name} {isMe && <span className="text-xs text-gray-400">(you)</span>}
            </p>
            <p className="truncate text-xs text-gray-500">{user.email}</p>
          </div>
        </div>
      </td>
      <td className="px-4 py-3">
        <select
          value={user.role}
          disabled={locked || update.isPending}
          onChange={(e) => changeRole(e.target.value as Role)}
          aria-label={`Role of ${user.name}`}
          className={`${selectClass} py-1 capitalize disabled:opacity-60`}
        >
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </td>
      <td className="px-4 py-3 capitalize text-gray-600">{user.provider === "google" ? "Google" : "Email"}</td>
      <td className="whitespace-nowrap px-4 py-3 text-gray-600">{formatDate(user.createdAt)}</td>
      <td className="px-4 py-3">
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${user.isBlocked ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-800"}`}>
          {user.isBlocked ? "Blocked" : "Active"}
        </span>
        {update.isError && <p className="mt-1 text-xs text-red-600">{update.error.message}</p>}
      </td>
      <td className="px-4 py-3 text-right">
        {!isMe && user.role === "admin" && <span className="text-xs text-gray-400">Admin, protected</span>}
        {!locked && (
          <Button
            variant={user.isBlocked ? "secondary" : "danger"}
            className="px-3 py-1 text-sm"
            loading={update.isPending && "isBlocked" in (update.variables ?? {})}
            disabled={update.isPending}
            onClick={toggleBlock}
          >
            {user.isBlocked ? "Unblock" : "Block"}
          </Button>
        )}
      </td>
    </tr>
  );
}
