import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth/AuthCard";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { PageLoader } from "@/components/ui/Spinner";

export const metadata: Metadata = { title: "Create account | Cholo" };

export default function RegisterPage() {
  return (
    <AuthCard title="Create your account" subtitle="Rent a ride, or earn from your own">
      <Suspense fallback={<PageLoader />}>
        <RegisterForm />
      </Suspense>
    </AuthCard>
  );
}
