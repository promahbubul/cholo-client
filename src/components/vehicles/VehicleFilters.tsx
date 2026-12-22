"use client";

import { useState, type FormEvent } from "react";

export type Filters = Record<string, string | undefined>;

const selectClass =
  "rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500";

// The filter bar. It does not keep its own copy of the filters: it starts from the
// values in the URL, and on change it hands new values to onApply, which updates the URL.
export function VehicleFilters({ current, onApply, onReset }: { current: Filters; onApply: (f: Filters) => void; onReset: () => void }) {
  const [priceError, setPriceError] = useState("");

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const values: Filters = {};
    for (const [key, value] of Object.entries(form)) values[key] = value.trim() || undefined;

    // Client-side check before asking the server
    if (values.minPrice && values.maxPrice && Number(values.minPrice) > Number(values.maxPrice)) {
      return setPriceError("Min price cannot be more than max price");
    }
    setPriceError("");
    onApply(values);
  }

  // Dropdowns apply right away; text fields apply on Enter or the Search button
  const submitOnChange = (e: { currentTarget: HTMLSelectElement }) => e.currentTarget.form?.requestSubmit();

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          name="search"
          type="search"
          defaultValue={current.search}
          placeholder="Search by name or brand, e.g. Axio"
          maxLength={50}
          className="flex-1 rounded-lg border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <input
          name="location"
          defaultValue={current.location}
          placeholder="City, e.g. Dhaka"
          maxLength={50}
          className="rounded-lg border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-emerald-500 sm:w-44"
        />
        <button type="submit" className="rounded-lg bg-emerald-600 px-5 py-2 font-medium text-white hover:bg-emerald-700">
          Search
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select name="type" defaultValue={current.type ?? ""} onChange={submitOnChange} className={selectClass} aria-label="Vehicle type">
          <option value="">Cars & bikes</option>
          <option value="car">Cars</option>
          <option value="bike">Bikes</option>
        </select>
        <select name="transmission" defaultValue={current.transmission ?? ""} onChange={submitOnChange} className={selectClass} aria-label="Transmission">
          <option value="">Any gearbox</option>
          <option value="automatic">Automatic</option>
          <option value="manual">Manual</option>
        </select>
        <input name="minPrice" type="number" min={0} defaultValue={current.minPrice} placeholder="Min ৳" aria-label="Minimum price per day" className={`${selectClass} w-24`} />
        <input name="maxPrice" type="number" min={0} defaultValue={current.maxPrice} placeholder="Max ৳" aria-label="Maximum price per day" className={`${selectClass} w-24`} />
        <select name="sort" defaultValue={current.sort ?? "newest"} onChange={submitOnChange} className={`${selectClass} sm:ml-auto`} aria-label="Sort by">
          <option value="newest">Newest first</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
          <option value="oldest">Oldest first</option>
        </select>
        <button type="button" onClick={onReset} className="px-2 text-sm text-gray-500 hover:text-gray-800 hover:underline">
          Clear
        </button>
      </div>
      {priceError && <p className="text-sm text-red-600">{priceError}</p>}
    </form>
  );
}
