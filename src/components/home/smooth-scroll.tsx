"use client"

import Lenis from "lenis"
import "lenis/dist/lenis.css"
import { useCallback, useEffect, useSyncExternalStore } from "react"

/**
 * rantai-page `components/layout/smooth-scroll.tsx`, so LLMOps scrolls like
 * rantai.dev: Lenis on mouse and trackpad desktops, native inertia on
 * touch, no smoothing when the visitor asks for less motion. In-page
 * links glide there too (Lenis's anchors on a desktop, `glideTo` on a phone).
 * Mounted by the landing layout only; the docs keep native scrolling.
 */

function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      const media = window.matchMedia(query)
      media.addEventListener("change", onStoreChange)
      return () => media.removeEventListener("change", onStoreChange)
    },
    [query]
  )
  const getSnapshot = useCallback(() => window.matchMedia(query).matches, [query])
  return useSyncExternalStore(subscribe, getSnapshot, () => false)
}

const DESKTOP_MOTION =
  "(min-width: 768px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"

/** Enhanced scrolling is for mouse/trackpad desktops; touch keeps native inertia. */
export function useDesktopMotion() {
  return useMediaQuery(DESKTOP_MOTION)
}

/**
 * In-page links land 80 px from the top, just below the 64 px bar, as on
 * rantai.dev (its Lenis anchors offset is -80). Here the 80 px is each
 * section's `scroll-margin-top` (landing.css), which Lenis already adds, so
 * the offset is not given twice; it also covers links without JavaScript.
 */
const ANCHOR_OFFSET = 80

let activeLenis: Lenis | null = null

/** The running Lenis, if any (the menu sheet stops it while open). */
export function getLenis() {
  return activeLenis
}

let glide = 0

/**
 * Without Lenis (phones), glides there frame by frame: native smooth
 * scrolling is not reliable everywhere. A touch or wheel stops it.
 */
function glideTo(y: number, duration: number) {
  cancelAnimationFrame(glide)
  const from = window.scrollY
  const max = document.documentElement.scrollHeight - window.innerHeight
  const to = Math.max(0, Math.min(max, y))
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  if (reduce || Math.abs(to - from) < 2) {
    window.scrollTo(0, to)
    return
  }
  const stop = () => {
    cancelAnimationFrame(glide)
    window.removeEventListener("touchstart", stop)
    window.removeEventListener("wheel", stop)
  }
  window.addEventListener("touchstart", stop, { passive: true })
  window.addEventListener("wheel", stop, { passive: true })
  const start = performance.now()
  const ms = duration * 1000
  const tick = (now: number) => {
    const t = Math.min(1, (now - start) / ms)
    // A soft ease in and out, so the middle of a long trip doesn't rush
    const k = (1 - Math.cos(Math.PI * t)) / 2
    window.scrollTo(0, from + (to - from) * k)
    if (t < 1) glide = requestAnimationFrame(tick)
    else stop()
  }
  glide = requestAnimationFrame(tick)
}

/** Smoothly scrolls to `y`, through Lenis when it is running. */
export function smoothScrollTo(y: number, duration = 0.9) {
  if (activeLenis) activeLenis.scrollTo(y, { duration })
  else glideTo(y, duration)
}

/** Scrolls to the top, through Lenis when it is running. */
export function scrollToTop() {
  if (activeLenis) activeLenis.scrollTo(0)
  else {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" })
  }
}

/** Smoothly scrolls to an in-page section (`#serve`), below the bar. */
export function scrollToId(id: string) {
  const el = id === "top" ? null : document.getElementById(id)
  if (id !== "top" && !el) return false
  const margin = el ? Number.parseFloat(getComputedStyle(el).scrollMarginTop) : 0
  const y = el ? el.getBoundingClientRect().top + window.scrollY - (margin || ANCHOR_OFFSET) : 0
  if (activeLenis) activeLenis.scrollTo(y)
  else glideTo(y, 0.9)
  return true
}

export function SmoothScroll() {
  const desktopMotion = useDesktopMotion()

  useEffect(() => {
    if (!desktopMotion) return

    const lenis = new Lenis({
      lerp: 0.1,
      autoRaf: true,
      anchors: true,
    })
    activeLenis = lenis

    return () => {
      lenis.destroy()
      if (activeLenis === lenis) activeLenis = null
    }
  }, [desktopMotion])

  // Phones (no Lenis): in-page links glide instead of jumping.
  useEffect(() => {
    if (desktopMotion) return
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.("a[href^='#']")
      if (!(a instanceof HTMLAnchorElement)) return
      let id = ""
      try {
        id = decodeURIComponent(a.hash.slice(1))
      } catch {
        return
      }
      if (!id || !scrollToId(id)) return
      e.preventDefault()
    }
    document.addEventListener("click", onClick)
    return () => document.removeEventListener("click", onClick)
  }, [desktopMotion])

  return null
}
