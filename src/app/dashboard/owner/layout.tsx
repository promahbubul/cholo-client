import { RequireAuth } from "@/components/auth/RequireAuth";

export default function OwnerLayout({ children }: LayoutProps<"/dashboard/owner">) {
  return <RequireAuth roles={["owner"]}>{children}</RequireAuth>;
}
