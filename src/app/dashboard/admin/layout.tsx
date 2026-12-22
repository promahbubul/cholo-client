import { RequireAuth } from "@/components/auth/RequireAuth";

export default function AdminLayout({ children }: LayoutProps<"/dashboard/admin">) {
  return <RequireAuth roles={["admin"]}>{children}</RequireAuth>;
}
