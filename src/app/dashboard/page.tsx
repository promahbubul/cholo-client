"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { dashboardPath } from "@/lib/routes";
import { PageLoader } from "@/components/ui/Spinner";

// /dashboard on its own: send each user to their role's dashboard
export default function DashboardIndex() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) router.replace(dashboardPath(user.role));
  }, [user, router]);

  return <PageLoader />;
}
