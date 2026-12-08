"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

type GalleryImage = {
  url: string;
  alt: string;
};

export function ProductGallery({ images }: { images: GalleryImage[] }) {
  const [active, setActive] = useState(0);
  if (images.length === 0) {
    return <div className="aspect-[4/5] bg-muted" aria-hidden />;
  }
  const current = images[Math.min(active, images.length - 1)]!;

  return (
    <div className="grid gap-3">
      <div className="relative aspect-[4/5] overflow-hidden bg-muted">
        <Image
          key={current.url}
          src={current.url}
          alt={current.alt}
          fill
          priority
          className="object-cover transition-opacity duration-300"
          sizes="(min-width: 1024px) 50vw, 100vw"
        />
      </div>
      {images.length > 1 ? (
        <div className="grid grid-cols-4 gap-3" role="listbox" aria-label="Product images">
          {images.map((image, index) => (
            <button
              key={image.url}
              type="button"
              role="option"
              aria-selected={index === active}
              aria-label={`Show image ${index + 1}`}
              onClick={() => setActive(index)}
              className={cn(
                "relative aspect-square overflow-hidden bg-muted ring-offset-background transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                index === active ? "ring-2 ring-foreground" : "opacity-80 hover:opacity-100",
              )}
            >
              <Image src={image.url} alt={image.alt} fill className="object-cover" sizes="20vw" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
