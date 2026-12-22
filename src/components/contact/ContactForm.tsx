"use client";

import { useMutation } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError } from "@/lib/api";
import { CONTACT_MESSAGE_MAX, CONTACT_SUBJECTS, contactSchema, fieldErrors, type FieldErrors } from "@/lib/validation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export function ContactForm() {
  const { user } = useAuth();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [messageLength, setMessageLength] = useState(0);

  const send = useMutation({
    mutationFn: (body: Record<string, string>) => api("/contact", { method: "POST", body }),
    // The server's field errors (if any) are shown under the same inputs
    onError: (err) => err instanceof ApiError && err.errors && setErrors(err.errors),
  });

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const parsed = contactSchema.safeParse(values);
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    // website is the hidden honeypot field; a person leaves it empty
    send.mutate({ ...parsed.data, website: values.website ?? "" });
  }

  if (send.isSuccess) {
    return (
      <div role="status" className="flex flex-col items-center gap-3 rounded-3xl border border-black/5 bg-white p-10 text-center">
        <p className="flex size-16 items-center justify-center rounded-full bg-emerald-100 text-3xl">✓</p>
        <h2 className="font-display text-2xl font-bold text-ink">Message sent</h2>
        <p className="max-w-sm text-gray-600">Thanks for writing. We will reply to your email as soon as we can.</p>
        <Button variant="secondary" onClick={() => send.reset()}>
          Send another
        </Button>
      </div>
    );
  }

  return (
    // key: "who is logged in" loads after the first render. When it arrives, the form
    // is created again so the defaultValues below pick up the name and email.
    <form key={user?.id ?? "guest"} onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 rounded-3xl border border-black/5 bg-white p-6 sm:p-8">
      <h2 className="font-display text-2xl font-bold text-ink">Send us a message</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {/* Logged-in users get their name and email filled in */}
        <Input label="Your name" name="name" defaultValue={user?.name} autoComplete="name" error={errors.name} />
        <Input label="Email" name="email" type="email" defaultValue={user?.email} autoComplete="email" error={errors.email} />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="subject" className="text-sm font-medium text-gray-700">
          What is it about?
        </label>
        <select
          id="subject"
          name="subject"
          defaultValue=""
          aria-invalid={!!errors.subject}
          className={`rounded-lg border bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-emerald-500 ${errors.subject ? "border-red-500" : "border-gray-300"}`}
        >
          <option value="" disabled>
            Choose a topic
          </option>
          {CONTACT_SUBJECTS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        {errors.subject && <p className="text-sm text-red-600">{errors.subject[0]}</p>}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="message" className="text-sm font-medium text-gray-700">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          rows={6}
          maxLength={CONTACT_MESSAGE_MAX}
          onChange={(e) => setMessageLength(e.target.value.length)}
          aria-invalid={!!errors.message}
          placeholder="Tell us what happened. A booking date or vehicle name helps."
          className={`resize-y rounded-lg border px-3 py-2 outline-none focus:ring-2 focus:ring-emerald-500 ${errors.message ? "border-red-500" : "border-gray-300"}`}
        />
        <div className="flex justify-between text-sm">
          <span className="text-red-600">{errors.message?.[0]}</span>
          <span className="tabular-nums text-gray-400">
            {messageLength}/{CONTACT_MESSAGE_MAX}
          </span>
        </div>
      </div>

      {/* Honeypot: hidden from people and screen readers, but bots fill it in */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

      {send.isError && !(send.error instanceof ApiError && send.error.errors) && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {send.error.message}
        </p>
      )}

      <Button type="submit" loading={send.isPending} className="self-start rounded-full px-6">
        Send message
      </Button>
    </form>
  );
}
