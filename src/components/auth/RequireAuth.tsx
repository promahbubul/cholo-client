"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import { dashboardPath, loginUrl } from "@/lib/routes";
import type { Role } from "@/lib/types";
import { PageLoader } from "@/components/ui/Spinner";

// Layer 2 of protecting private pages. proxy.ts only saw that a cookie exists;
// here we know the real user (from /api/auth/me) and their role.
// This is about what the user SEES. Real protection is on the server: even if someone
// bypasses this, the API refuses their requests.
export function RequireAuth({ roles, children }: { roles?: Role[]; children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // The cookie was there but invalid or expired: go to login, then come back here
    if (!loading && !user) {
      router.replace(loginUrl(window.location.pathname + window.location.search));
    }
  }, [loading, user, router]);

  if (loading || !user) return <PageLoader label="Checking your session..." />;

  if (roles && !roles.includes(user.role)) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 py-20 text-center">
        <p className="text-5xl">🚫</p>
        <h1 className="text-xl font-semibold">This page is not for your account</h1>
        <p className="text-gray-500">You are logged in as {user.role}.</p>
        <Link href={dashboardPath(user.role)} className="font-medium text-emerald-700 hover:underline">
          Go to your dashboard
        </Link>
      </div>
    );
  }

  return children;
}
