"use client"

import { useEffect, useRef, useState } from "react"
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Boxes,
  Brain,
  BrainCog,
  Columns2,
  Compass,
  Database,
  FlaskConical,
  House,
  ListTodo,
  MessageSquareMore,
  NotebookPen,
  Radio,
  RotateCw,
  ScrollText,
  Settings,
  Sparkles,
  Workflow,
  type LucideIcon,
} from "lucide-react"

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
 * Google Chrome on macOS (light): the tab strip with the traffic lights, then
 * the toolbar with the address bar. The LLMOps console is a web app, so it is
 * always shown in a browser window (DESIGN.md §2), with Sequoia's 10 px corners.
 */
export function ChromeWindow({ title, path, children, className }: { title: string; path: string; children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "flex flex-col overflow-hidden rounded-window bg-white shadow-[0_0_0_1px_rgb(13_11_24/0.08),0_28px_64px_-24px_rgb(40_28_100/0.28),0_2px_6px_rgb(13_11_24/0.05)]",
        className
      )}
    >
      <div aria-hidden="true" className="flex h-10 shrink-0 items-end gap-2 bg-[#dfe1e5] pl-3">
        <span className="mb-[14px] flex items-center gap-2 self-end">
          <span className="size-3 rounded-full bg-[#ff5f57]" />
          <span className="size-3 rounded-full bg-[#febc2e]" />
          <span className="size-3 rounded-full bg-[#28c840]" />
        </span>
        <span className="ml-3 flex h-8 max-w-[240px] min-w-0 items-center gap-2 rounded-t-[10px] bg-white px-3 text-[12px] font-medium text-[#2b2f36]">
          <LlmopsMark className="h-3.5 w-auto shrink-0 text-navy" />
          <span className="truncate">{title}</span>
        </span>
      </div>
      <div aria-hidden="true" className="flex h-9 shrink-0 items-center gap-3 border-b border-[#e6e8eb] bg-white px-3 text-[#80868b]">
        <ArrowLeft className="size-3.5" />
        <ArrowRight className="size-3.5 opacity-40" />
        <RotateCw className="size-3.5" />
        <span className="flex h-[26px] min-w-0 flex-1 items-center rounded-full bg-[#f1f3f4] px-3 text-[12.5px] text-[#3c4043]">
          llmops.internal<span className="text-[#80868b]">/{path}</span>
        </span>
      </div>
      {children}
    </div>
  )
}

const NAV: [string, LucideIcon][] = [
  ["Dashboard", House],
  ["Traces", Activity],
  ["Tasks", ListTodo],
  ["Interact", MessageSquareMore],
  ["Semantic Duo", Brain],
  ["Fine-tune", Sparkles],
  ["Evals", FlaskConical],
  ["Generations", Columns2],
  ["Prompts", ScrollText],
  ["Workflows", Workflow],
  ["Deployments", Radio],
  ["Notes", NotebookPen],
]
const WORKSPACE: [string, LucideIcon][] = [
  ["Hub", Compass],
  ["Model Registry", Boxes],
  ["Dataset", Database],
  ["Compute", BrainCog],
]

/**
 * The LLMOps console as it is: the sidebar of RantAI-LLMOps
 * `src/components/layout/app-shell.tsx` (same menus, same icons, same order)
 * and the page area, in the app's own colours and Poppins.
 */
export function Console({ active, children }: { active: string; children: React.ReactNode }) {
  const item = ([label, Icon]: [string, LucideIcon]) => (
    <span
      key={label}
      className={cn(
        "flex h-7 items-center gap-2.5 rounded-[7px] px-2 text-[12.5px] whitespace-nowrap text-(--a-soft)",
        label === active && "bg-(--a-surface-2) font-medium text-(--a-ink)"
      )}
    >
      <Icon className="size-3.5 shrink-0" strokeWidth={1.8} />
      {label}
    </span>
  )
  return (
    <div className="app-ui flex min-h-0 flex-1 text-[13px] leading-[1.45]">
      <div aria-hidden="true" className="flex w-[184px] shrink-0 flex-col gap-0.5 overflow-hidden border-r border-(--a-line) bg-(--a-side) px-2 py-3 max-xl:hidden">
        <span className="flex items-center gap-2 px-2 pt-1 pb-3 text-[13px] font-semibold whitespace-nowrap">
          <LlmopsMark className="h-4 w-auto text-navy" />
          RantAI LLMOps
        </span>
        {NAV.map(item)}
        <span className="px-2 pt-2.5 pb-1 text-[10.5px] text-(--a-faint)">Workspace</span>
        {WORKSPACE.map(item)}
        <span className="mt-auto">{item(["Settings", Settings])}</span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-3 overflow-hidden px-5 py-[18px]">{children}</div>
    </div>
  )
}

/* Small pieces of the app's UI (shadcn new-york, as the app styles them). */

export function AppTitle({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-[17px] font-semibold tracking-[-0.01em]">{title}</p>
        {sub && <p className="mt-0.5 truncate text-[12px] text-(--a-soft)">{sub}</p>}
      </div>
      {children}
    </div>
  )
}

export function AppCard({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("rounded-xl border border-(--a-line) bg-(--a-card) p-3.5", className)}>{children}</div>
}

export function AppBadge({ tone, children }: { tone: "ok" | "info" | "err" | "mute"; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 shrink-0 items-center rounded-full px-2 text-[10.5px] font-semibold tracking-[0.02em] whitespace-nowrap",
        tone === "ok" && "bg-(--a-ok-pale) text-(--a-ok)",
        tone === "info" && "bg-(--a-info-pale) text-(--a-info)",
        tone === "err" && "bg-(--a-err-pale) text-(--a-err)",
        tone === "mute" && "bg-(--a-surface-2) text-(--a-soft)"
      )}
    >
      {children}
    </span>
  )
}

export function AppButton({ children, outline }: { children: React.ReactNode; outline?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex h-[30px] shrink-0 items-center gap-1.5 rounded-lg px-3 text-[12px] font-medium whitespace-nowrap",
        outline ? "text-(--a-ink) shadow-[inset_0_0_0_1px_var(--a-line)]" : "bg-(--a-ink) text-(--a-bg)"
      )}
    >
      {children}
    </span>
  )
}

export function AppSegment({ items, active }: { items: string[]; active: string }) {
  return (
    <span className="inline-flex shrink-0 gap-0.5 rounded-lg bg-(--a-surface-2) p-0.5 text-[12px]">
      {items.map((i) => (
        <span key={i} className={cn("rounded-md px-2.5 py-1 whitespace-nowrap text-(--a-soft)", i === active && "bg-(--a-card) font-medium text-(--a-ink) shadow-[0_1px_2px_rgb(0_0_0/0.06)]")}>
          {i}
        </span>
      ))}
    </span>
  )
}

/** A thin progress bar in the app's style. */
export function AppBar({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn("block h-1.5 overflow-hidden rounded-full bg-(--a-surface-2)", className)}>
      <span className="block h-full rounded-full bg-(--a-ink) transition-[width] duration-500 ease-out-soft" style={{ width: `${value}%` }} />
    </span>
  )
}

/* ---------- data helpers ---------- */

/** Polyline points for a series in a w×h box. */
export function points(series: number[], w: number, h: number, min: number, max: number, pad = 4) {
  const span = max - min || 1
  return series
    .map((v, i) => `${(pad + (i / (series.length - 1)) * (w - 2 * pad)).toFixed(1)},${(pad + (1 - (v - min) / span) * (h - 2 * pad)).toFixed(1)}`)
    .join(" ")
}

/** A deterministic, plausible LoRA loss curve (sample data). */
export function lossCurve(n: number, start: number, end: number, noise = 0.06, seed = 7) {
  let s = seed
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280) - 0.5
  return Array.from({ length: n }, (_, i) => {
    const k = i / (n - 1)
    return end + (start - end) * Math.exp(-4.2 * k) + rnd() * noise * (1 - k * 0.5)
  })
}

/** Syntax colours for code on the dark code panels (each ≥ 4.5:1 on #0d0b18). */
export const CODE = {
  prompt: "text-[#8c87a6]",
  command: "text-[#b9a8ff]",
  flag: "text-[#f0a8d8]",
  string: "text-[#a8e6b8]",
  key: "text-[#ffd479]",
} as const
