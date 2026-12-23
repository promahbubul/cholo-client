"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api";
import { loginSchema, fieldErrors, type FieldErrors } from "@/lib/validation";
import { dashboardPath, safeRedirect } from "@/lib/routes";
import type { User } from "@/lib/types";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { GoogleButton } from "./GoogleButton";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  // The page the user wanted before we sent them here, e.g. /dashboard/owner
  const redirectTo = safeRedirect(searchParams.get("redirect"));
  const { user, login, loginWithGoogle } = useAuth();

  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  // Next.js (Cache Components) does not destroy this page when we navigate away: it hides
  // it with React <Activity>, state included. After a successful login, `submitting` stays
  // true on purpose (the spinner shows while the dashboard loads), so coming back here
  // after logging out would show a spinning, disabled button and the old password.
  // This cleanup runs when the page is hidden and starts the form fresh.
  useLayoutEffect(() => {
    const form = formRef.current;
    return () => {
      setSubmitting(false);
      setErrors({});
      setFormError("");
      form?.reset(); // clears the typed email and password
    };
  }, []);

  const goNext = (u: User) => router.replace(redirectTo ?? dashboardPath(u.role));

  // Already logged in (e.g. opened /login in a new tab)? Skip the form.
  useEffect(() => {
    if (user && !submitting) router.replace(redirectTo ?? dashboardPath(user.role));
  }, [user, submitting, redirectTo, router]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError("");

    // 1. Check on the client first: instant feedback, no request needed
    const parsed = loginSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});

    // 2. Ask the server (it checks everything again)
    setSubmitting(true);
    try {
      goNext(await login(parsed.data));
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Something went wrong");
      if (err instanceof ApiError && err.errors) setErrors(err.errors);
      setSubmitting(false);
    }
  }

  async function handleGoogle(credential: string) {
    setFormError("");
    setSubmitting(true);
    try {
      goNext(await loginWithGoogle(credential));
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Google login failed");
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      {/* noValidate: we show our own messages instead of the browser's popups */}
      <form ref={formRef} onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Input label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          error={errors.password}
        />
        {formError && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {formError}
          </p>
        )}
        <Button type="submit" loading={submitting}>
          Log in
        </Button>
      </form>

      <Divider />
      <GoogleButton onCredential={handleGoogle} />

      <p className="text-center text-sm text-gray-600">
        New to Cholo?{" "}
        <Link
          // Keep the redirect, so signing up also brings the user back to where they were
          href={redirectTo ? `/register?redirect=${encodeURIComponent(redirectTo)}` : "/register"}
          className="font-medium text-emerald-700 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}

export function Divider() {
  return (
    <div className="flex items-center gap-3 text-xs uppercase text-gray-400">
      <span className="h-px flex-1 bg-gray-200" />
      or
      <span className="h-px flex-1 bg-gray-200" />
    </div>
  );
}
