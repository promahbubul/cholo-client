"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { VehicleType } from "@/lib/types";

const TYPES: { value: VehicleType | ""; label: string }[] = [
  { value: "", label: "Any" },
  { value: "car", label: "🚗 Car" },
  { value: "bike", label: "🏍️ Bike" },
];

// The search box in the hero. It does not search by itself: it builds the same URL
// the Vehicles page uses for its filters (/vehicles?type=car&location=Dhaka) and goes there.
export function HeroSearch() {
  const router = useRouter();
  const [type, setType] = useState<VehicleType | "">("");
  const [location, setLocation] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (type) params.set("type", type);
    if (location.trim()) params.set("location", location.trim());
    router.push(`/vehicles${params.size ? `?${params}` : ""}`);
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full max-w-xl flex-col gap-2 rounded-3xl bg-white p-2 shadow-2xl shadow-black/30 sm:flex-row sm:items-center">
      <div className="flex rounded-2xl bg-gray-100 p-1" role="radiogroup" aria-label="Vehicle type">
        {TYPES.map((t) => (
          <button
            key={t.label}
            type="button"
            role="radio"
            aria-checked={type === t.value}
            onClick={() => setType(t.value)}
            className={`flex-1 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium transition ${
              type === t.value ? "bg-white text-ink shadow-sm" : "text-gray-500 hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <label className="flex flex-1 items-center gap-2 px-3">
        <span aria-hidden>📍</span>
        <span className="sr-only">Location</span>
        <input
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Where? e.g. Dhaka"
          maxLength={50}
          className="w-full bg-transparent py-2 text-ink outline-none placeholder:text-gray-400"
        />
      </label>
      <button type="submit" className="rounded-2xl bg-emerald-600 px-6 py-3 font-semibold text-white transition hover:bg-emerald-700">
        Find a ride
      </button>
    </form>
  );
}
