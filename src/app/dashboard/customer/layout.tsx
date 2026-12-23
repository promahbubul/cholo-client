import { RequireAuth } from "@/components/auth/RequireAuth";

// Only customers. An owner who types /dashboard/customer sees "not for your account".
export default function CustomerLayout({ children }: LayoutProps<"/dashboard/customer">) {
  return <RequireAuth roles={["customer"]}>{children}</RequireAuth>;
}
