import { RequireAuth } from "@/components/auth/RequireAuth";

// Not checked for instant navigation: <RequireAuth> (here and in the dashboard layout) shows a loader until the
// browser knows who is logged in, so this part is never in the server-rendered HTML.
// That is on purpose (private pages need the user first), so we tell Next.js not to
// expect an instant UI here. https://nextjs.org/docs/messages/instant-unrendered-segment
export const instant = false;

// Only customers. An owner who types /dashboard/customer sees "not for your account".
export default function CustomerLayout({ children }: LayoutProps<"/dashboard/customer">) {
  return <RequireAuth roles={["customer"]}>{children}</RequireAuth>;
}
