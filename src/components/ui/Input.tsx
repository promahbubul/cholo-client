import type { InputHTMLAttributes } from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  name: string;
  error?: string[];
};

// A labelled input that shows its validation error underneath
export function Input({ label, name, error, className = "", ...rest }: Props) {
  const errorId = `${name}-error`;
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={name} className="text-sm font-medium text-gray-700">
        {label}
      </label>
      <input
        id={name}
        name={name}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined} // screen readers read the error too
        className={`rounded-lg border px-3 py-2 outline-none transition focus:ring-2 focus:ring-emerald-500 ${
          error ? "border-red-500" : "border-gray-300"
        } ${className}`}
        {...rest}
      />
      {error && (
        <p id={errorId} className="text-sm text-red-600">
          {error[0]}
        </p>
      )}
    </div>
  );
}
