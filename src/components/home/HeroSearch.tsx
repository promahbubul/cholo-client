"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { VehicleType } from "@/lib/types";

// Cities that have vehicles in the demo data. The server matches the city exactly
// ("Dhaka", not "Dhak"), so suggesting real names saves an empty result page.
const CITIES = ["Dhaka", "Chittagong", "Sylhet", "Cox's Bazar", "Rajshahi", "Khulna"];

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
    <form
      onSubmit={handleSubmit}
      className="grid w-full max-w-xl grid-cols-1 overflow-hidden rounded-xl bg-white text-ink shadow-lg shadow-black/20 sm:grid-cols-[10rem_1fr_auto]"
    >
      {/* Each field is a label + control stacked, like a booking form, not a pill row */}
      <label className="flex flex-col gap-0.5 border-b border-gray-200 px-4 py-2.5 focus-within:bg-gray-50 sm:border-b-0 sm:border-r">
        <span className="text-xs font-semibold text-gray-500">Vehicle</span>
        <select
          value={type}
          onChange={(e) => setType(e.target.value as VehicleType | "")}
          className="-ml-0.5 cursor-pointer bg-transparent font-medium outline-none"
        >
          <option value="">Car or bike</option>
          <option value="car">Car</option>
          <option value="bike">Bike</option>
        </select>
      </label>

      <label className="flex flex-col gap-0.5 px-4 py-2.5 focus-within:bg-gray-50">
        <span className="text-xs font-semibold text-gray-500">Pick-up city</span>
        <input
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          list="hero-cities"
          placeholder="Anywhere"
          maxLength={50}
          className="w-full bg-transparent font-medium outline-none placeholder:font-normal placeholder:text-gray-400"
        />
        <datalist id="hero-cities">
          {CITIES.map((city) => (
            <option key={city} value={city} />
          ))}
        </datalist>
      </label>

      <div className="p-2 sm:pl-0">
        <button
          type="submit"
          className="h-full w-full rounded-lg bg-emerald-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
        >
          Search
        </button>
      </div>
    </form>
  );
}
