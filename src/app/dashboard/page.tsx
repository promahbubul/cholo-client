import { DashboardRedirect } from "@/components/dashboard/DashboardRedirect";

// /dashboard on its own: send each user to their role's dashboard
export default function DashboardIndex() {
  return <DashboardRedirect />;
}
