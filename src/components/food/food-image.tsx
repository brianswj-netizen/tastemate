"use client";

import { useState } from "react";
import Image from "next/image";
import type { FoodImageMeta } from "@/types/food-image";
import { cn } from "@/lib/utils";

type Props = {
  image: FoodImageMeta | null | undefined;
  alt: string;
  /** Uniform card crop — Discovery uses 4/3; Explore list uses square */
  aspectClassName?: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** Show pulse skeleton until photo loads (default true when URL present) */
  showSkeleton?: boolean;
};

/**
 * Shared food photo — real photography only.
 * Loading → skeleton; missing/broken URL → neutral placeholder (never emoji).
 */
export function FoodImage({
  image,
  alt,
  aspectClassName = "aspect-[4/3]",
  className,
  sizes = "(max-width: 480px) 45vw, 220px",
  priority = false,
  showSkeleton = true,
}: Props) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const showPhoto = Boolean(image?.url?.startsWith("http")) && !failed;
  const skeleton = showSkeleton && showPhoto && !loaded;

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden bg-[var(--cream-deep)]",
        aspectClassName,
        className,
      )}
    >
      {skeleton && (
        <div
          className="absolute inset-0 z-[1] animate-pulse bg-[linear-gradient(110deg,var(--cream-deep)_0%,color-mix(in_srgb,var(--charcoal)_8%,var(--cream))_45%,var(--cream-deep)_100%)]"
          aria-hidden
        />
      )}
      {showPhoto ? (
        <Image
          src={image!.url}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          loading={priority ? undefined : "lazy"}
          className={cn("object-cover transition-opacity duration-200", loaded ? "opacity-100" : "opacity-0")}
          onLoad={() => setLoaded(true)}
          onError={() => {
            setFailed(true);
            setLoaded(false);
          }}
        />
      ) : (
        <div
          className="absolute inset-0 bg-[linear-gradient(160deg,var(--cream-deep)_0%,color-mix(in_srgb,var(--charcoal)_12%,var(--cream))_100%)]"
          role="img"
          aria-label={alt}
        />
      )}
    </div>
  );
}
