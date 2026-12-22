import type { Metadata } from "next";
import { ProfileView } from "@/components/dashboard/ProfileView";

export const metadata: Metadata = { title: "Profile | Cholo" };

// Not checked for instant navigation: <RequireAuth> in the dashboard layout shows a loader until the
// browser knows who is logged in, so this part is never in the server-rendered HTML.
// That is on purpose (private pages need the user first), so we tell Next.js not to
// expect an instant UI here. https://nextjs.org/docs/messages/instant-unrendered-segment
export const instant = false;

export default function ProfilePage() {
  return <ProfileView />;
}
