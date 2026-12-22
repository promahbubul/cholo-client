import type { ReactNode } from "react";
import { Button } from "./Button";

// The "nothing here" state, e.g. no vehicles match the filters
export function EmptyState({ icon = "🔍", title, text, action }: { icon?: string; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-14 text-center">
      <p className="text-4xl">{icon}</p>
      <h2 className="text-lg font-semibold">{title}</h2>
      {text && <p className="max-w-sm text-sm text-gray-500">{text}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

// The "something went wrong" state, with a way to try again
export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-6 py-12 text-center">
      <p className="text-4xl">⚠️</p>
      <h2 className="text-lg font-semibold text-red-800">Could not load this</h2>
      <p className="max-w-sm text-sm text-red-700">{message}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
