"use client";

import { useRef, useState } from "react";
import { z } from "zod";
import { api } from "@/lib/api";
import { MAX_IMAGE_MB, MAX_IMAGES } from "@/lib/vehicleForm";
import { Spinner } from "@/components/ui/Spinner";
import { VehicleImage } from "@/components/vehicles/VehicleImage";

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

// Upload photos (or paste a link). The value is just a list of image URLs:
// the form saves URLs, the files themselves live on Cloudinary.
export function ImageUploader({ value, onChange, error }: { value: string[]; onChange: (urls: string[]) => void; error?: string[] }) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(0); // how many files are on their way
  const [message, setMessage] = useState("");
  const [link, setLink] = useState("");

  const slotsLeft = MAX_IMAGES - value.length - uploading;

  async function handleFiles(files: FileList | null) {
    setMessage("");
    if (!files?.length) return;
    const chosen = Array.from(files).slice(0, Math.max(slotsLeft, 0));
    if (files.length > chosen.length) setMessage(`You can add up to ${MAX_IMAGES} photos.`);

    // Check on the client first, so a wrong file does not even get uploaded.
    // The server checks the same things again.
    const valid: File[] = [];
    for (const file of chosen) {
      if (!ALLOWED.includes(file.type)) {
        setMessage(`${file.name}: only JPG, PNG or WebP`);
      } else if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
        setMessage(`${file.name}: must be ${MAX_IMAGE_MB} MB or smaller`);
      } else {
        valid.push(file);
      }
    }

    setUploading((n) => n + valid.length);
    // Upload all at once; each finished photo is added as soon as it is ready
    let urls = value;
    await Promise.all(
      valid.map(async (file) => {
        const form = new FormData();
        form.append("image", file); // the server reads the field called "image"
        try {
          const { data } = await api<{ url: string }>("/uploads/image", { method: "POST", body: form });
          urls = [...urls, data.url];
          onChange(urls);
        } catch (err) {
          setMessage(`${file.name}: ${err instanceof Error ? err.message : "upload failed"}`);
        } finally {
          setUploading((n) => n - 1);
        }
      })
    );
    if (fileInput.current) fileInput.current.value = ""; // allow picking the same file again
  }

  function addLink() {
    const parsed = z.url().safeParse(link.trim());
    if (!parsed.success) return setMessage("Paste a full image link starting with https://");
    if (slotsLeft <= 0) return setMessage(`You can add up to ${MAX_IMAGES} photos.`);
    onChange([...value, parsed.data]);
    setLink("");
    setMessage("");
  }

  const remove = (url: string) => onChange(value.filter((u) => u !== url));
  const makeCover = (url: string) => onChange([url, ...value.filter((u) => u !== url)]);

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {value.map((url, i) => (
          <div key={url} className="group relative aspect-4/3 overflow-hidden rounded-xl border border-gray-200 bg-gray-100">
            <VehicleImage src={url} alt={`Photo ${i + 1}`} className="size-full object-cover" />
            {i === 0 && (
              <span className="absolute left-2 top-2 rounded-full bg-emerald-600 px-2 py-0.5 text-xs font-medium text-white">Cover</span>
            )}
            <div className="absolute inset-x-2 bottom-2 flex justify-end gap-1">
              {i > 0 && (
                <button type="button" onClick={() => makeCover(url)} className="rounded-md bg-white/90 px-2 py-1 text-xs font-medium hover:bg-white">
                  Make cover
                </button>
              )}
              <button type="button" onClick={() => remove(url)} className="rounded-md bg-white/90 px-2 py-1 text-xs font-medium text-red-600 hover:bg-white" aria-label={`Remove photo ${i + 1}`}>
                Remove
              </button>
            </div>
          </div>
        ))}

        {Array.from({ length: uploading }, (_, i) => (
          <div key={`up-${i}`} className="flex aspect-4/3 items-center justify-center rounded-xl border border-dashed border-gray-300 text-emerald-600">
            <Spinner className="size-6" />
          </div>
        ))}

        {slotsLeft > 0 && (
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            className="flex aspect-4/3 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-gray-300 text-sm text-gray-500 hover:border-emerald-500 hover:text-emerald-700"
          >
            <span className="text-2xl">＋</span>
            Upload photos
            <span className="text-xs text-gray-400">JPG, PNG, WebP · max {MAX_IMAGE_MB} MB</span>
          </button>
        )}
      </div>

      <input ref={fileInput} type="file" accept={ALLOWED.join(",")} multiple hidden onChange={(e) => handleFiles(e.target.files)} />

      {slotsLeft > 0 && (
        <div className="flex gap-2">
          <input
            value={link}
            onChange={(e) => setLink(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault(); // Enter here adds the link; it must not submit the whole form
                addLink();
              }
            }}
            placeholder="…or paste an image link"
            className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button type="button" onClick={addLink} className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium hover:bg-gray-50">
            Add link
          </button>
        </div>
      )}

      {(message || error) && <p className="text-sm text-red-600">{message || error?.[0]}</p>}
    </div>
  );
}
