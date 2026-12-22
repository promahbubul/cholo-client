"use client";

import { useState } from "react";

// A vehicle photo with a fallback when the URL is broken.
// We use a plain <img>, not next/image: owners can paste image URLs from any website,
// and next/image only accepts hosts listed in next.config.ts ahead of time.
export function VehicleImage({ src, alt, className = "" }: { src?: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className={`flex items-center justify-center bg-gray-100 text-4xl text-gray-300 ${className}`}>
        🚘
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element -- see the comment above
  return <img src={src} alt={alt} loading="lazy" className={className} onError={() => setFailed(true)} />;
}
