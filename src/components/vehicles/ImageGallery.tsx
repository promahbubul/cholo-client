"use client";

import { useState } from "react";
import { VehicleImage } from "./VehicleImage";

// One big photo, and small thumbnails to switch between them
export function ImageGallery({ images, alt }: { images: string[]; alt: string }) {
  const [active, setActive] = useState(0);

  return (
    <div className="flex flex-col gap-3">
      <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-gray-100">
        <VehicleImage key={active} src={images[active]} alt={alt} className="size-full object-cover" />
      </div>
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto">
          {images.map((src, i) => (
            <button
              key={src}
              onClick={() => setActive(i)}
              aria-label={`Show photo ${i + 1}`}
              className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 ${
                i === active ? "border-emerald-600" : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <VehicleImage src={src} alt="" className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
