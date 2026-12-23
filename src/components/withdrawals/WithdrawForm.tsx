"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { api, ApiError } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import type { WithdrawMethod } from "@/lib/types";
import { fieldErrors, withdrawSchema, type FieldErrors } from "@/lib/validation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { METHOD_LABELS } from "./WithdrawalsTable";

const METHODS: WithdrawMethod[] = ["bkash", "nagad", "bank"];

// Ask for the whole available balance. There is no amount field on purpose:
// the server always pays out everything that is available.
export function WithdrawForm({ amount }: { amount: number }) {
  const queryClient = useQueryClient();
  const [method, setMethod] = useState<WithdrawMethod>("bkash");
  const [errors, setErrors] = useState<FieldErrors>({});

  const withdraw = useMutation({
    mutationFn: (body: unknown) => api("/withdrawals", { method: "POST", body }),
    onSuccess: () => {
      // The balance, the history and the overview numbers all changed
      queryClient.invalidateQueries({ queryKey: ["owner-balance"] });
      queryClient.invalidateQueries({ queryKey: ["my-withdrawals"] });
      queryClient.invalidateQueries({ queryKey: ["stats", "owner"] });
    },
    onError: (err) => {
      if (err instanceof ApiError && err.errors) setErrors(err.errors);
    },
  });

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // Same rules as the server, for an instant message. The server checks again.
    const parsed = withdrawSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    if (confirm(`Withdraw ${formatPrice(amount)} to ${METHOD_LABELS[method]}?`)) withdraw.mutate(parsed.data);
  }

  const isMobile = method !== "bank";

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-medium text-gray-700">Send the money to</legend>
        <div className="grid grid-cols-3 gap-2">
          {METHODS.map((m) => (
            <label
              key={m}
              className="cursor-pointer rounded-lg border border-gray-300 px-3 py-2 text-center text-sm font-medium has-checked:border-emerald-600 has-checked:bg-emerald-50"
            >
              <input
                type="radio"
                name="method"
                value={m}
                checked={method === m}
                onChange={() => {
                  setMethod(m);
                  setErrors({});
                }}
                className="sr-only"
              />
              {METHOD_LABELS[m]}
            </label>
          ))}
        </div>
      </fieldset>

      {/* key: switching method gives fresh, empty inputs (a bKash number is not a bank account) */}
      <div key={method} className="grid gap-4 sm:grid-cols-2">
        {method === "bank" && (
          <Input label="Bank name" name="bankName" placeholder="e.g. BRAC Bank" error={errors.bankName} />
        )}
        <Input label="Account holder name" name="accountName" autoComplete="name" error={errors.accountName} />
        <Input
          label={isMobile ? `${METHOD_LABELS[method]} number` : "Account number"}
          name="accountNumber"
          inputMode="numeric"
          placeholder={isMobile ? "01XXXXXXXXX" : "Digits only"}
          error={errors.accountNumber}
        />
      </div>

      {withdraw.isError && !(withdraw.error instanceof ApiError && withdraw.error.errors) && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {withdraw.error.message}
        </p>
      )}

      <Button type="submit" loading={withdraw.isPending} className="self-start">
        Withdraw {formatPrice(amount)}
      </Button>
    </form>
  );
}
