import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Canvas primitives for the Live Build homepage: the page is a design canvas
 * where SiteBanao builds a real site. The cursor is the one from the logo.
 */

/** The SiteBanao cursor (from the logo mark) with its name tag. */
export function BuilderCursor({ className, label = "SiteBanao" }: { className?: string; label?: string }) {
  return (
    <span aria-hidden className={cn("pointer-events-none flex items-start", className)}>
      <svg viewBox="-1.5 -1.5 20 24" className="h-6 w-5 drop-shadow-[0_2px_3px_rgb(22_19_43/0.35)]">
        <path
          d="M0 0 .4 17.4l4.3-4.4 3.6 7.1 3.3-1.6-3.6-7 6.1-.5L0 0Z"
          fill="var(--color-signal-deep)"
          stroke="var(--color-board)"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
      <span className="mt-4 -ml-1 rounded-md bg-signal-deep px-2 py-0.5 text-xs font-medium whitespace-nowrap text-board">
        {label}
      </span>
    </span>
  );
}

/** A selection outline with corner handles, positioned in percentages of its board. */
export function Selection({ box, className }: { box: Box; className?: string }) {
  const style: CSSProperties = { left: `${box.l}%`, top: `${box.t}%`, width: `${box.w}%`, height: `${box.h}%` };
  const handle = "absolute size-2 border-[1.5px] border-signal bg-board";
  return (
    <span aria-hidden style={style} className={cn("pointer-events-none absolute outline-[1.5px] outline-signal outline-solid", className)}>
      <span className={cn(handle, "-top-1 -left-1")} />
      <span className={cn(handle, "-top-1 -right-1")} />
      <span className={cn(handle, "-bottom-1 -left-1")} />
      <span className={cn(handle, "-right-1 -bottom-1")} />
    </span>
  );
}

export interface Box {
  l: number;
  t: number;
  w: number;
  h: number;
}

/** An artboard: a name above, a size on the right, the board itself below. */
export function Artboard({
  name,
  size = "1440 × 900",
  children,
  className,
  boardClassName,
}: {
  name: string;
  size?: string;
  children: ReactNode;
  className?: string;
  boardClassName?: string;
}) {
  return (
    <figure className={cn("min-w-0", className)}>
      <figcaption className="mb-2 flex items-baseline justify-between gap-4 text-[13px] text-mist">
        <span className="truncate">{name}</span>
        <span className="shrink-0 tabular-nums">{size}</span>
      </figcaption>
      <div
        className={cn(
          "relative overflow-hidden rounded-[6px] bg-board shadow-[0_1px_2px_rgb(22_19_43/0.06),0_24px_48px_-24px_rgb(22_19_43/0.28)] ring-1 ring-night/10",
          boardClassName,
        )}
      >
        {children}
      </div>
    </figure>
  );
}

/** A real screenshot of a built page, filling its board. */
export function Shot({
  src,
  alt,
  sizes,
  priority,
  eager,
  className,
}: {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  /** Load straight away (small images that appear on scroll-driven swaps). */
  eager?: boolean;
  className?: string;
}) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      loading={priority ? undefined : eager ? "eager" : undefined}
      className={cn("object-cover object-top", className)}
    />
  );
}
