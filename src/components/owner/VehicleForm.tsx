"use client";

import { useState, type FormEvent } from "react";
import { ApiError } from "@/lib/api";
import { capitalize } from "@/lib/format";
import type { Vehicle } from "@/lib/types";
import { fieldErrors, type FieldErrors } from "@/lib/validation";
import { FUEL_TYPES, TRANSMISSIONS, vehicleFormSchema, type VehicleFormValues } from "@/lib/vehicleForm";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ImageUploader } from "./ImageUploader";

const selectClass = "rounded-lg border border-gray-300 bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-emerald-500";

// One form for both "add" and "edit". For edit, `initial` fills in the current values.
export function VehicleForm({ initial, submitLabel, onSubmit }: {
  initial?: Vehicle;
  submitLabel: string;
  onSubmit: (values: VehicleFormValues) => Promise<unknown>;
}) {
  // Photos are not a normal input, so they live in state; the rest is read from the form on submit
  const [images, setImages] = useState<string[]>(initial?.images ?? []);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError("");
    const form = new FormData(e.currentTarget);

    const parsed = vehicleFormSchema.safeParse({
      ...Object.fromEntries(form),
      images,
      isAvailable: form.get("isAvailable") === "on", // a checkbox sends "on" only when ticked
    });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      setFormError("Please fix the highlighted fields.");
      return;
    }
    setErrors({});

    setSaving(true);
    try {
      await onSubmit(parsed.data);
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Could not save the vehicle");
      if (err instanceof ApiError && err.errors) setErrors(err.errors);
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      <Section title="Photos" hint="The first photo is the cover shown in search results.">
        <ImageUploader value={images} onChange={setImages} error={errors.images} />
      </Section>

      <Section title="Basic info">
        <fieldset className="flex gap-3">
          <legend className="sr-only">Vehicle type</legend>
          {(["car", "bike"] as const).map((t) => (
            <label key={t} className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-gray-300 py-3 font-medium has-checked:border-emerald-600 has-checked:bg-emerald-50">
              <input type="radio" name="type" value={t} defaultChecked={(initial?.type ?? "car") === t} className="sr-only" />
              {t === "car" ? "🚗 Car" : "🏍️ Bike"}
            </label>
          ))}
        </fieldset>
        <Input label="Title" name="title" defaultValue={initial?.title} placeholder="e.g. Toyota Axio 2018" error={errors.title} />
        <div className="grid gap-4 sm:grid-cols-3">
          <Input label="Brand" name="brand" defaultValue={initial?.brand} placeholder="Toyota" error={errors.brand} />
          <Input label="Model" name="model" defaultValue={initial?.model} placeholder="Axio" error={errors.model} />
          <Input label="Year" name="year" type="number" defaultValue={initial?.year} placeholder="2018" error={errors.year} />
        </div>
      </Section>

      <Section title="Details">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Price per day (৳)" name="pricePerDay" type="number" min={1} defaultValue={initial?.pricePerDay} error={errors.pricePerDay} />
          <Input label="City" name="location" defaultValue={initial?.location} placeholder="Dhaka" error={errors.location} />
          <Input label="Seats" name="seats" type="number" min={1} max={20} defaultValue={initial?.seats} error={errors.seats} />
          <Select label="Gearbox" name="transmission" options={TRANSMISSIONS} defaultValue={initial?.transmission} error={errors.transmission} />
          <Select label="Fuel" name="fuelType" options={FUEL_TYPES} defaultValue={initial?.fuelType} error={errors.fuelType} />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="description" className="text-sm font-medium text-gray-700">
            Description <span className="font-normal text-gray-400">(optional)</span>
          </label>
          <textarea
            id="description"
            name="description"
            rows={4}
            maxLength={1000}
            defaultValue={initial?.description}
            placeholder="Condition, what is included (helmet, driver, AC...), pick-up area"
            className="rounded-lg border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-emerald-500"
          />
          {errors.description && <p className="text-sm text-red-600">{errors.description[0]}</p>}
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="isAvailable" defaultChecked={initial?.isAvailable ?? true} className="size-4 accent-emerald-600" />
          Show in search results and accept bookings
        </label>
      </Section>

      {formError && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {formError}
        </p>
      )}
      <Button type="submit" loading={saving} className="self-start px-6 py-2.5">
        {submitLabel}
      </Button>
    </form>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-5">
      <div>
        <h2 className="font-semibold">{title}</h2>
        {hint && <p className="text-sm text-gray-500">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

function Select({ label, name, options, defaultValue, error }: {
  label: string;
  name: string;
  options: readonly string[];
  defaultValue?: string;
  error?: string[];
}) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={name} className="text-sm font-medium text-gray-700">
        {label}
      </label>
      <select id={name} name={name} defaultValue={defaultValue ?? ""} className={`${selectClass} ${error ? "border-red-500" : ""}`}>
        <option value="" disabled>
          Choose...
        </option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o === "cng" ? "CNG" : capitalize(o)}
          </option>
        ))}
      </select>
      {error && <p className="text-sm text-red-600">{error[0]}</p>}
    </div>
  );
}
