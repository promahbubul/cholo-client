export function Spinner({ className = "size-8" }: { className?: string }) {
  return (
    <span
      role="status"
      aria-label="Loading"
      className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent ${className}`}
    />
  );
}

// Full-area loading state, used while a page waits for data
export function PageLoader({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 py-20 text-emerald-600">
      <Spinner />
      <p className="text-sm text-gray-500">{label}</p>
    </div>
  );
}
