"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowRight, ArrowUpRight } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * The official LLMOps mark (rantai-page `public/logo/RantAI LLMOps Light.svg`),
 * same shapes and colours, with the viewBox cropped to the ink so `h-[22px]`
 * means 22 px of visible logo (DESIGN.md §5). Always full colour, never
 * recoloured: on a dark surface it sits in a small white tile (DESIGN.md §5).
 */
export function LlmopsMark({ className }: { className?: string }) {
  return (
    <svg viewBox="11 0 108 130" className={className} aria-hidden="true" focusable="false">
      <rect x="92" y="0" width="27" height="108" rx="4" fill="#5CB6F9" />
      <rect x="51" y="22" width="28" height="86" rx="4" fill="#050A30" />
      <rect x="11" y="22" width="27" height="108" rx="4" fill="#050A30" />
    </svg>
  )
}

/** A small tooltip for an element that has no visible label of its own. */
export function Tip({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("group/tip relative inline-flex", className)}>
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 translate-y-1 rounded-lg bg-navy px-2.5 py-1.5 text-[12px] leading-none font-medium whitespace-nowrap text-white opacity-0 shadow-[0_8px_24px_-8px_rgb(0_0_0/0.6)] transition-[opacity,translate] delay-0 duration-150 ease-out group-hover/tip:translate-y-0 group-hover/tip:opacity-100 group-hover/tip:delay-300 group-has-[:focus-visible]/tip:translate-y-0 group-has-[:focus-visible]/tip:opacity-100"
      >
        {label}
      </span>
    </span>
  )
}

/** rantai-page `shared/pill-link.tsx`, in LLMOps colours. */
export function PillLink({
  href,
  children,
  variant = "solid",
  icon = "arrow",
  external = false,
  className,
  ...rest
}: {
  href: string
  children: React.ReactNode
  variant?: "solid" | "outline" | "light"
  icon?: "arrow" | "external" | "none"
  external?: boolean
  className?: string
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "className">) {
  const Icon = icon === "external" ? ArrowUpRight : ArrowRight
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...rest}
      className={cn(
        "group inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full px-5 text-[15px] font-medium whitespace-nowrap transition-[background-color,border-color,color,transform] duration-200 ease-out active:scale-[0.97] motion-reduce:transition-none",
        variant === "solid" && "bg-navy text-white hover:bg-navy-2",
        variant === "outline" && "border border-fg/15 text-fg hover:border-fg/30 hover:bg-fg/[0.04]",
        variant === "light" && "bg-white text-navy hover:bg-white/90",
        className
      )}
    >
      {children}
      {icon !== "none" && (
        <Icon
          aria-hidden="true"
          className={cn(
            "size-4 transition-transform duration-200 motion-reduce:transition-none",
            icon === "external" ? "group-hover:translate-x-0.5 group-hover:-translate-y-0.5" : "group-hover:translate-x-0.5"
          )}
        />
      )}
    </a>
  )
}

/** True while the element is on screen (animations only run then). */
export function useInView<T extends Element>(threshold = 0.25, once = false) {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        setInView(e.isIntersecting)
        if (e.isIntersecting && once) io.disconnect()
      },
      { threshold }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [threshold, once])
  return [ref, inView] as const
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const on = () => setReduced(mq.matches)
    on()
    mq.addEventListener("change", on)
    return () => mq.removeEventListener("change", on)
  }, [])
  return reduced
}

/**
 * The question chips above a looping demo (hero and example). The active one
 * is lit, and its bottom line fills while the demo holds before moving on:
 * the caller drives each line through `bars`.
 */
export function Picks({
  label,
  items,
  active,
  onPick,
  bars,
  className,
}: {
  label: string
  items: string[]
  active: number
  onPick: (i: number) => void
  bars: React.RefObject<(HTMLSpanElement | null)[]>
  className?: string
}) {
  return (
    <div role="group" aria-label={label} className={cn("flex gap-1.5", className)}>
      {items.map((x, i) => (
        <button
          key={x}
          type="button"
          aria-pressed={i === active}
          onClick={() => onPick(i)}
          className={cn(
            "relative h-9 overflow-hidden rounded-full px-4 text-[14px] font-medium whitespace-nowrap transition-[background-color,color,transform] duration-200 ease-out-soft active:scale-[0.96] max-lg:flex-1 max-lg:px-1.5 max-lg:text-[13.5px]",
            i === active ? "bg-accent-pale text-accent-ink" : "bg-fg/5 text-fg-soft hover:bg-fg/9"
          )}
        >
          {x}
          <span
            ref={(el) => {
              bars.current[i] = el
            }}
            aria-hidden="true"
            className={cn("absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-accent/50", i !== active && "opacity-0")}
          />
        </button>
      ))}
    </div>
  )
}

/**
 * A wait that can be paused: `onDone` fires after `ms` of time spent while
 * `running`, and `bar` (if any) fills along. A new `token` starts it over.
 */
export function useHold(token: unknown, ms: number, running: boolean, onDone: () => void, bar?: () => HTMLElement | null | undefined) {
  const left = useRef(ms)
  const done = useRef(onDone)
  const getBar = useRef(bar)
  useEffect(() => {
    done.current = onDone
    getBar.current = bar
  })
  useEffect(() => {
    left.current = ms
    const b = getBar.current?.()
    if (b) b.style.transform = "scaleX(0)"
  }, [token, ms])
  useEffect(() => {
    if (!running || token == null) return
    const start = performance.now()
    const b = getBar.current?.()
    let raf = 0
    const tick = (now: number) => {
      const rest = left.current - (now - start)
      if (b) b.style.transform = `scaleX(${1 - Math.max(0, rest) / ms})`
      if (rest <= 0) {
        left.current = 0
        done.current()
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      left.current = Math.max(0, left.current - (performance.now() - start))
    }
  }, [token, ms, running])
}

/** Syntax colours for code on the dark code panels (each ≥ 4.5:1 on #0d0b18). */
export const CODE = {
  prompt: "text-[#8c87a6]",
  command: "text-[#b9a8ff]",
  flag: "text-[#f0a8d8]",
  string: "text-[#a8e6b8]",
  key: "text-[#ffd479]",
} as const
