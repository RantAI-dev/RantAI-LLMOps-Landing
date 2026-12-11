"use client"

import { useEffect, useId, useRef } from "react"
import { ArrowRight, ArrowUpRight, Menu, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { HOME, type Lang } from "@/lib/i18n"

import { DEMO_URL, NAV_ANCHORS } from "@/lib/site"
import { LlmopsMark } from "@/components/home/shared"

/**
 * The family navbar: rantai-page `components/layout/navbar.tsx` copied 1:1
 * (markup, classes, sizes, timings) with LLMOps's links and colours by role:
 * foreground → fg, background → page, muted → card, border → fg at 10 %.
 * Sticky, solid at the top; once the page scrolls, a hairline and frosted
 * glass on md and up. Turns dark while a `[data-nav-dark]` section sits
 * under it, as rantai.dev does (the LLMOps page has none today).
 *
 * Product-specific, as the owner asked: the bar's main button is the live
 * demo, Talk to us sits beside it as a ghost button; the links light up by
 * the section on screen (scroll spy) instead of by route. The links need
 * room, so the full list shows from xl (1280 px) and the sheet takes over
 * below it. The sheet is a native <dialog> with the same
 * look and motion as rantai.dev's Radix sheet. Scrolled/dark state is written
 * as attributes, so scrolling never re-renders React.
 */

// rantai.dev's nav pill, with aria-current from the scroll spy.
const pill =
  "rounded-full px-3.5 py-2 text-sm text-(--bar-fg)/70 transition-colors hover:bg-(--bar-muted) hover:text-(--bar-fg) aria-[current]:bg-(--bar-muted) aria-[current]:text-(--bar-fg)"

const sheetLink =
  "group flex min-h-14 items-center justify-between border-b border-fg/10 text-lg font-medium text-fg/60 transition-colors aria-[current]:text-fg"

const COPY = {
  en: {
    talk: "Talk to us",
    demo: "Try the demo",
    demoShort: "Demo",
    home: "Home",
    homeLabel: "RantAI LLMOps home",
    menu: "Open menu",
    close: "Close",
    sheetTitle: "Navigation",
    sheetDesc: "Explore RantAI LLMOps: product, train, check, speech, edge and serve.",
    language: "Language",
    main: "Main",
    mobile: "Mobile",
  },
  id: {
    talk: "Hubungi kami",
    demo: "Coba demo",
    demoShort: "Demo",
    home: "Beranda",
    homeLabel: "Beranda RantAI LLMOps",
    menu: "Buka menu",
    close: "Tutup",
    sheetTitle: "Navigasi",
    sheetDesc: "Jelajahi RantAI LLMOps: produk, latih, periksa, suara, edge, dan pakai.",
    language: "Bahasa",
    main: "Utama",
    mobile: "Menu HP",
  },
}

/** rantai-page `language-switcher.tsx`: English at `/`, Indonesian at `/id`. */
function LanguageSwitch({ lang, size = "sm", className = "" }: { lang: Lang; size?: "sm" | "lg"; className?: string }) {
  const pad = size === "lg" ? "px-5 py-2.5 text-sm" : "px-2.5 py-1 text-xs"
  return (
    <div role="group" aria-label={COPY[lang].language} className={cn("flex items-center rounded-full bg-(--bar-fg)/[0.06] p-0.5", className)}>
      {(["en", "id"] as const).map((l) => (
        <a
          key={l}
          href={HOME[l]}
          hrefLang={l}
          lang={l}
          aria-current={l === lang ? "true" : undefined}
          aria-label={l === "en" ? "English" : "Bahasa Indonesia"}
          className={cn(
            "rounded-full font-medium transition-[background-color,color,box-shadow] duration-200",
            pad,
            l === lang ? "bg-(--bar-bg) text-(--bar-fg) shadow-[0_1px_2px_rgb(0_0_0/0.08)]" : "text-(--bar-fg)/55 hover:text-(--bar-fg)"
          )}
        >
          {l.toUpperCase()}
        </a>
      ))}
    </div>
  )
}

export function TopBar({ lang }: { lang: Lang }) {
  const t = COPY[lang]
  const links = NAV_ANCHORS.map((a) => ({ href: a.href, label: a.label[lang], spy: a.href as string | undefined }))
  const headerRef = useRef<HTMLElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const sheetId = useId()

  // Scrolled, and dark while a dark section sits under the bar (rantai.dev).
  useEffect(() => {
    const header = headerRef.current
    if (!header) return
    let frame = 0
    const apply = () => {
      frame = 0
      const scrolled = window.scrollY > 8
      if (header.hasAttribute("data-scrolled") !== scrolled) header.toggleAttribute("data-scrolled", scrolled)
      const dark = [...document.querySelectorAll<HTMLElement>("[data-nav-dark]")].some((el) => {
        const r = el.getBoundingClientRect()
        return r.top <= 64 && r.bottom >= 32
      })
      if (header.hasAttribute("data-dark") !== dark) header.toggleAttribute("data-dark", dark)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(apply)
    }
    apply()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("nav-theme", onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("nav-theme", onScroll)
    }
  }, [])

  // Scroll spy: the section crossing the middle of the screen lights its link.
  useEffect(() => {
    const roots = [headerRef.current, dialogRef.current]
    const owner = new Map<string, string>()
    for (const a of NAV_ANCHORS) for (const id of a.spy) owner.set(id, a.href)
    const order = NAV_ANCHORS.flatMap((a) => [...a.spy])
    const visible = new Set<string>()
    let current: string | null = null
    const paint = () => {
      const id = order.filter((s) => visible.has(s)).at(-1) ?? null
      const href = id ? (owner.get(id) ?? null) : null
      if (href === current) return
      current = href
      for (const root of roots) {
        root?.querySelectorAll<HTMLAnchorElement>("a[data-spy]").forEach((a) => {
          if (a.dataset.spy === href) a.setAttribute("aria-current", "location")
          else a.removeAttribute("aria-current")
        })
      }
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target.id)
          else visible.delete(e.target.id)
        }
        paint()
      },
      { rootMargin: "-45% 0px -50% 0px" }
    )
    for (const id of order) {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    }
    return () => io.disconnect()
  }, [])

  // The phone sheet: rantai.dev's sheet motion (fade + 2.5rem slide, 200 ms
  // ease-in-out, both ways) on a native <dialog>.
  const openSheet = () => {
    const d = dialogRef.current
    if (!d || d.open) return
    d.removeAttribute("data-closing")
    d.showModal()
    document.documentElement.style.overflow = "hidden"
    buttonRef.current?.setAttribute("aria-expanded", "true")
  }
  const closeSheet = () => {
    const d = dialogRef.current
    if (!d?.open || d.hasAttribute("data-closing")) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      d.close()
      return
    }
    d.setAttribute("data-closing", "")
    window.setTimeout(() => {
      d.removeAttribute("data-closing")
      d.close()
    }, 200)
  }
  useEffect(() => {
    const d = dialogRef.current
    if (!d) return
    const onClose = () => {
      document.documentElement.style.overflow = ""
      buttonRef.current?.setAttribute("aria-expanded", "false")
      buttonRef.current?.focus({ preventScroll: true })
    }
    const onCancel = (e: Event) => {
      e.preventDefault()
      closeSheet()
    }
    const onBackdrop = (e: MouseEvent) => {
      if (e.target === d) closeSheet()
    }
    const mq = window.matchMedia("(min-width: 80rem)")
    const onWide = () => {
      if (mq.matches && d.open) d.close()
    }
    d.addEventListener("close", onClose)
    d.addEventListener("cancel", onCancel)
    d.addEventListener("click", onBackdrop)
    mq.addEventListener("change", onWide)
    return () => {
      d.removeEventListener("close", onClose)
      d.removeEventListener("cancel", onCancel)
      d.removeEventListener("click", onBackdrop)
      mq.removeEventListener("change", onWide)
    }
  }, [])

  return (
    <header
      ref={headerRef}
      className="ll-bar-colors sticky inset-x-0 top-0 z-50 border-b border-transparent bg-(--bar-bg) text-(--bar-fg) transition-[background-color,border-color,color] duration-500 data-[scrolled]:border-(--bar-border) md:data-[scrolled]:bg-(--bar-bg)/85 md:data-[scrolled]:backdrop-blur-xl data-[dark]:border-(--bar-border) md:data-[dark]:bg-(--bar-bg)/80 md:data-[dark]:backdrop-blur-xl"
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-6 px-5 sm:px-8">
        <div className="flex min-w-0 items-center gap-10">
          <a href="#top" aria-label={t.homeLabel} className="flex shrink-0 items-center gap-2.5 text-(--bar-fg) transition-opacity hover:opacity-75">
            <LlmopsMark className="h-[22px] w-auto" />
            <span className="text-[19px] font-semibold tracking-[-0.03em] whitespace-nowrap max-[359px]:text-[17px]">RantAI LLMOps</span>
          </a>

          <nav aria-label={t.main} className="hidden xl:block">
            <ul className="flex items-center gap-1">
              {links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} data-spy={l.spy} className={pill}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <LanguageSwitch lang={lang} className="hidden xl:flex" />
          <a
            href="#contact"
            className="group inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-transparent px-4 text-sm font-medium text-(--bar-fg) transition-colors hover:bg-(--bar-muted) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent max-sm:hidden xl:h-9"
          >
            {t.talk}
          </a>
          {/* rantai-page `shared/pill-link.tsx`, solid, at the navbar's size */}
          <a
            href={DEMO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-(--bar-cta) px-4 text-sm font-medium text-(--bar-cta-fg) transition-colors hover:bg-(--bar-cta-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent max-[359px]:hidden xl:h-9"
          >
            <span className="max-[479px]:hidden">{t.demo}</span>
            <span className="min-[480px]:hidden">{t.demoShort}</span>
            <ArrowUpRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none max-[479px]:hidden" />
          </a>
          {/* rantai-page `ui/button.tsx`, ghost, icon size, as its navbar sets it */}
          <button
            ref={buttonRef}
            type="button"
            aria-label={t.menu}
            aria-haspopup="dialog"
            aria-expanded="false"
            aria-controls={sheetId}
            onClick={openSheet}
            className="-mr-2 inline-flex size-10 shrink-0 items-center justify-center rounded-[0.45rem] border border-transparent bg-clip-padding text-(--bar-fg) transition-all outline-none select-none hover:bg-(--bar-muted) focus-visible:border-fg/30 focus-visible:ring-3 focus-visible:ring-fg/15 aria-expanded:bg-(--bar-muted) xl:hidden"
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        id={sheetId}
        aria-labelledby={`${sheetId}-title`}
        aria-describedby={`${sheetId}-desc`}
        data-lenis-prevent
        className="fam-sheet ll-bar-colors fixed inset-y-0 right-0 left-auto m-0 h-full max-h-none w-3/4 max-w-none flex-col gap-4 overflow-y-auto border-l border-fg/10 bg-page bg-clip-padding p-0 text-sm text-fg shadow-lg sm:max-w-sm"
      >
        <div className="flex flex-col gap-0.5 p-4 pr-14">
          <p id={`${sheetId}-title`} className="text-base font-medium text-fg">
            {t.sheetTitle}
          </p>
          <p id={`${sheetId}-desc`} className="text-sm text-fg/65">
            {t.sheetDesc}
          </p>
        </div>
        <nav aria-label={t.mobile} className="flex flex-1 flex-col px-4">
          {[{ href: "#top", label: t.home, spy: undefined }, ...links].map((l) => (
            <a key={l.href} href={l.href} data-spy={l.spy} onClick={closeSheet} className={sheetLink}>
              {l.label}
              <span aria-hidden="true" className="mr-1 size-1.5 rounded-full bg-accent opacity-0 group-aria-[current]:opacity-100" />
            </a>
          ))}
          <a
            href={DEMO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-8 inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-navy px-7 text-[15px] font-medium text-white transition-colors hover:bg-navy-2"
          >
            {t.demo}
            <ArrowUpRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none" />
          </a>
          <a
            href="#contact"
            onClick={closeSheet}
            className="group mt-3 inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full border border-fg/15 px-7 text-[15px] font-medium text-fg transition-colors hover:bg-fg/[0.04]"
          >
            {t.talk}
            <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
          </a>
          <LanguageSwitch lang={lang} size="lg" className="mt-8 self-start" />
        </nav>
        <button
          type="button"
          autoFocus
          onClick={closeSheet}
          className="absolute top-2 right-2 inline-flex size-10 shrink-0 items-center justify-center rounded-[min(0.36rem,12px)] border border-transparent bg-clip-padding text-fg transition-all outline-none select-none hover:bg-card focus-visible:border-fg/30 focus-visible:ring-3 focus-visible:ring-fg/15 active:translate-y-px"
        >
          <X className="size-4" aria-hidden="true" />
          <span className="sr-only">{t.close}</span>
        </button>
      </dialog>
    </header>
  )
}
