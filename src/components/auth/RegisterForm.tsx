"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api";
import { registerSchema, fieldErrors, type FieldErrors } from "@/lib/validation";
import { dashboardPath, safeRedirect } from "@/lib/routes";
import type { User } from "@/lib/types";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { GoogleButton } from "./GoogleButton";
import { Divider } from "./LoginForm";

const ROLE_OPTIONS = [
  { value: "customer", title: "I want to rent", text: "Find and book cars or bikes" },
  { value: "owner", title: "I want to earn", text: "List my vehicles for rent" },
] as const;

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = safeRedirect(searchParams.get("redirect"));
  // /register?role=owner (from "List your vehicle" links) starts with "I want to earn" chosen
  const initialRole = searchParams.get("role") === "owner" ? "owner" : "customer";
  const { user, register, loginWithGoogle } = useAuth();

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

  useEffect(() => {
    if (user && !submitting) router.replace(redirectTo ?? dashboardPath(user.role));
  }, [user, submitting, redirectTo, router]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError("");

    const parsed = registerSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});

    // confirmPassword was only for the browser: send just what the server needs
    const { name, email, password, role } = parsed.data;
    setSubmitting(true);
    try {
      goNext(await register({ name, email, password, role }));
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
      setFormError(err instanceof ApiError ? err.message : "Google sign up failed");
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <form ref={formRef} onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm font-medium text-gray-700">How will you use Cholo?</legend>
          <div className="grid grid-cols-2 gap-3">
            {ROLE_OPTIONS.map((opt) => (
              <label
                key={opt.value}
                className="flex cursor-pointer flex-col rounded-lg border border-gray-300 p-3 has-checked:border-emerald-600 has-checked:bg-emerald-50"
              >
                <input
                  type="radio"
                  name="role"
                  value={opt.value}
                  defaultChecked={opt.value === initialRole}
                  className="sr-only"
                />
                <span className="font-medium">{opt.title}</span>
                <span className="text-xs text-gray-500">{opt.text}</span>
              </label>
            ))}
          </div>
          {errors.role && <p className="text-sm text-red-600">{errors.role[0]}</p>}
        </fieldset>

        <Input label="Full name" name="name" autoComplete="name" error={errors.name} />
        <Input label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          error={errors.password}
        />
        <Input
          label="Confirm password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword}
        />
        {formError && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {formError}
          </p>
        )}
        <Button type="submit" loading={submitting}>
          Create account
        </Button>
      </form>

      <Divider />
      {/* New Google users start as customers; an admin can change the role later */}
      <GoogleButton onCredential={handleGoogle} />

      <p className="text-center text-sm text-gray-600">
        Already have an account?{" "}
        <Link
          href={redirectTo ? `/login?redirect=${encodeURIComponent(redirectTo)}` : "/login"}
          className="font-medium text-emerald-700 hover:underline"
        >
          Log in
        </Link>
      </p>
    </div>
  );
}
