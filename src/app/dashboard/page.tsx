import { DashboardRedirect } from "@/components/dashboard/DashboardRedirect";

// Not checked for instant navigation: <RequireAuth> in the dashboard layout shows a loader until the
// browser knows who is logged in, so this part is never in the server-rendered HTML.
// That is on purpose (private pages need the user first), so we tell Next.js not to
// expect an instant UI here. https://nextjs.org/docs/messages/instant-unrendered-segment
export const instant = false;

// /dashboard on its own: send each user to their role's dashboard
export default function DashboardIndex() {
  return <DashboardRedirect />;
}
