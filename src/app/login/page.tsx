import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth/AuthCard";
import { LoginForm } from "@/components/auth/LoginForm";
import { PageLoader } from "@/components/ui/Spinner";

export const metadata: Metadata = { title: "Log in | Cholo" };

export default function LoginPage() {
  return (
    <AuthCard title="Welcome back" subtitle="Log in to manage your bookings">
      {/* LoginForm reads ?redirect= from the URL, so Next.js needs it inside Suspense:
          the card is prerendered, the form fills in once the URL is known */}
      <Suspense fallback={<PageLoader />}>
        <LoginForm />
      </Suspense>
    </AuthCard>
  );
}
