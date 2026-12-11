import Image from "next/image"

import { cn } from "@/lib/utils"
import type { Screen } from "@/lib/screens"

/**
 * A product screenshot in a plain app window (three dots, the screen's
 * name). The shot is the real product with sample data, so it is a link to
 * the full-size file: on a phone it is the way to read it.
 */
export function ScreenWindow({
  shot,
  alt,
  label,
  sizes = "(min-width: 1024px) 760px, 100vw",
  priority = false,
  open,
  className,
}: {
  shot: Screen
  alt: string
  label: string
  sizes?: string
  priority?: boolean
  /** The link's accessible name. */
  open: string
  className?: string
}) {
  return (
    <figure className={cn("m-0 overflow-hidden rounded-window border border-fg/10 bg-white shadow-[0_24px_60px_-28px_rgb(58_40_150/0.35)]", className)}>
      <figcaption className="flex h-8 items-center gap-1.5 border-b border-fg/[0.07] bg-card px-3 sm:h-9">
        <span aria-hidden="true" className="size-2 rounded-full bg-line sm:size-2.5" />
        <span aria-hidden="true" className="size-2 rounded-full bg-line sm:size-2.5" />
        <span aria-hidden="true" className="size-2 rounded-full bg-line sm:size-2.5" />
        <span className="ml-2 truncate text-[11.5px] text-muted sm:text-[12px]">{label}</span>
      </figcaption>
      <a href={shot.src} target="_blank" rel="noopener noreferrer" aria-label={open} className="block outline-offset-[-3px]">
        <Image
          src={shot.src}
          alt={alt}
          width={shot.w}
          height={shot.h}
          sizes={sizes}
          priority={priority}
          loading={priority ? undefined : "lazy"}
          className="block h-auto w-full"
        />
      </a>
    </figure>
  )
}
