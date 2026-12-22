// Filter tabs like "All · Pending · Paid · ...". value "" means all.
export function StatusTabs<T extends string>({ options, value, onChange }: {
  options: { value: T | ""; label: string }[];
  value: T | "";
  onChange: (value: T | "") => void;
}) {
  return (
    <div className="flex gap-1 overflow-x-auto" role="tablist">
      {options.map((o) => (
        <button
          key={o.value || "all"}
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium transition ${
            value === o.value ? "bg-gray-900 text-white" : "bg-white text-gray-600 hover:bg-gray-100"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
