import { Suspense } from "react";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { PageLoader } from "@/components/ui/Spinner";

// Every /dashboard/* page: logged-in users only, inside the sidebar layout.
// DashboardShell reads the URL to highlight the menu, so it sits inside Suspense
// (needed for dynamic dashboard routes, e.g. editing a vehicle by id).
export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <RequireAuth>
      <Suspense fallback={<PageLoader />}>
        <DashboardShell>{children}</DashboardShell>
      </Suspense>
    </RequireAuth>
  );
}
