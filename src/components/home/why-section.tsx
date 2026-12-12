"use client"

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react"

import { cn } from "@/lib/utils"
import type { Lang } from "@/lib/i18n"
import { LlmopsMark, useInView, useReducedMotion } from "@/components/home/shared"
import { SectionHead } from "@/components/home/section-head"
import { smoothScrollTo } from "@/components/home/smooth-scroll"
import { BillScene, ChatScene, FileScene, type SceneProps } from "@/components/home/why-scenes"

/*
 * Why run your own model at all: three moments, each played side by side
 * for a cloud AI service and for your own model with LLMOps (everything runs
 * on the customer's GPU server; a fine-tune is an adapter over an open base
 * model). On a desktop one screen stays pinned and plays one moment per
 * third of the scroll; a rail above fills with the scroll, and each dot
 * lights the moment the fill reaches it. On a phone the moments are stacked.
 */

type Moment = { step: string; cloud: string; own: string }

const COPY: Record<
  Lang,
  { title: string; lede: string; mobileLede: string; rail: string; cloud: [string, string]; cloudShort: string; own: string; ownShort: string; moments: Moment[] }
> = {
  en: {
    title: "Why not a cloud AI service?",
    lede: "A cloud AI service is fine for general questions. Your business data is a different matter.",
    mobileLede: "Fine for general questions. Your business data is different.",
    rail: "Three differences",
    cloud: ["Cloud AI service", "ChatGPT, Gemini and the like"],
    cloudShort: "Cloud AI service",
    own: "Your own model, with LLMOps",
    ownShort: "With LLMOps",
    moments: [
      { step: "Your data", cloud: "Sent to the provider’s servers", own: "Stays on your server" },
      { step: "Cost", cloud: "A bill for every message", own: "No per-message bill; you run it on your own hardware" },
      { step: "Control", cloud: "The provider can change or retire it", own: "Stays the same version until you change it" },
    ],
  },
  id: {
    title: "Kenapa tidak pakai AI di cloud?",
    lede: "Layanan AI di cloud cocok untuk pertanyaan umum. Untuk data bisnis Anda, lain ceritanya.",
    mobileLede: "Cocok untuk hal umum. Data bisnis Anda lain cerita.",
    rail: "Tiga perbedaan",
    cloud: ["Layanan AI di cloud", "ChatGPT, Gemini, dan sejenisnya"],
    cloudShort: "AI di cloud",
    own: "Model Anda sendiri, dengan LLMOps",
    ownShort: "Dengan LLMOps",
    moments: [
      { step: "Data Anda", cloud: "Dikirim ke server penyedia", own: "Tetap di server Anda" },
      { step: "Biaya", cloud: "Tagihan untuk setiap pesan", own: "Tanpa tagihan per pesan; berjalan di hardware Anda sendiri" },
      { step: "Kendali", cloud: "Bisa diubah atau dihentikan penyedia", own: "Versinya tetap sama sampai Anda sendiri yang mengubahnya" },
    ],
  },
}

const SCENES: React.ComponentType<SceneProps>[] = [FileScene, BillScene, ChatScene]

/** The sticky bar's height: the pinned screen sits right under it. */
const BAR = 64

const DESKTOP = "(min-width: 1024px)"
function useDesktop() {
  const subscribe = useCallback((cb: () => void) => {
    const mq = window.matchMedia(DESKTOP)
    mq.addEventListener("change", cb)
    return () => mq.removeEventListener("change", cb)
  }, [])
  return useSyncExternalStore(subscribe, () => window.matchMedia(DESKTOP).matches, () => false)
}

/** One moment: a heading on a phone, then the two sides. */
function MomentView({
  lang,
  i,
  m,
  on,
  desktopPlay,
  desktop,
  token,
  still,
}: {
  lang: Lang
  i: number
  m: Moment
  on: boolean
  desktopPlay: boolean
  desktop: boolean
  token: number
  still: boolean
}) {
  const t = COPY[lang]
  const [ref, inView] = useInView<HTMLDivElement>(0.3)
  const Scene = SCENES[i]
  const play = desktop ? desktopPlay : inView
  return (
    <div
      ref={ref}
      data-moment={i}
      className={cn(
        "grid grid-cols-2 gap-2 lg:[grid-area:1/1] lg:gap-3 lg:transition-[opacity,translate,visibility] lg:duration-[450ms] lg:ease-out-soft",
        on ? "lg:visible lg:translate-y-0 lg:opacity-100" : "lg:invisible lg:translate-y-2.5 lg:opacity-0 lg:[transition-delay:0s,0s,450ms]"
      )}
    >
      <p className="col-span-2 mb-0.5 flex items-baseline gap-2 text-[17px] font-semibold tracking-[-0.01em] lg:hidden">
        <span className="text-[13px] font-medium text-muted tabular-nums">{i + 1}</span>
        {m.step}
      </p>
      {[false, true].map((own) => (
        <div key={String(own)} className={cn("min-w-0 rounded-[20px] p-3 pb-3.5 lg:rounded-none lg:bg-transparent lg:px-[26px] lg:pt-0 lg:pb-[22px]", own ? "bg-accent-pale" : "bg-card")}>
          <p className={cn("mb-2 text-[12.5px] font-semibold lg:hidden", own ? "text-accent-ink" : "text-fg-soft")}>{own ? t.ownShort : t.cloudShort}</p>
          <div className={cn("relative lg:h-[clamp(250px,calc(100dvh-500px),350px)]", i === 0 && "h-[200px]", i === 1 && "h-[270px]")}>
            <Scene lang={lang} own={own} play={play} token={token} still={still} />
          </div>
          <p
            className={cn(
              "mt-2.5 text-[14px] leading-[1.3] font-semibold tracking-[-0.01em] text-pretty lg:mt-3.5 lg:text-[21px] lg:leading-[1.25] lg:tracking-[-0.02em]",
              own ? "text-accent-ink" : "text-fg-soft"
            )}
          >
            {own ? m.own : m.cloud}
          </p>
        </div>
      ))}
    </div>
  )
}

export function WhySection({ lang }: { lang: Lang }) {
  const t = COPY[lang]
  const desktop = useDesktop()
  const still = useReducedMotion()
  const section = useRef<HTMLElement>(null)
  const fill = useRef<HTMLSpanElement>(null)
  const steps = useRef<(HTMLButtonElement | null)[]>([])
  const [pin, pinInView] = useInView<HTMLDivElement>(0.1)
  // The moment on screen, and how many times each has been brought on (so it starts over).
  const [run, setRun] = useState({ i: 0, tokens: [0, 0, 0] })

  // Scroll → rail fill, lit dots and the moment on screen. Written straight
  // to the DOM; React only hears when the moment changes.
  useEffect(() => {
    if (!desktop) return
    const update = () => {
      const s = section.current
      const p = pin.current
      if (!s || !p) return
      const span = s.offsetHeight - p.offsetHeight
      const progress = Math.min(1, Math.max(0, (BAR - s.getBoundingClientRect().top) / span))
      // The fill reaches the middle dot a third of the way in and the last at two thirds.
      const f = Math.min(1, progress * 1.5)
      fill.current?.style.setProperty("--f", String(f))
      let lit = 0
      steps.current.forEach((b, j) => {
        const on = f >= j / 2 - 0.001
        b?.toggleAttribute("data-lit", on)
        if (on) lit = j
      })
      setRun((r) => (r.i === lit ? r : { i: lit, tokens: r.tokens.map((x, j) => (j === lit ? x + 1 : x)) }))
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [desktop, pin])

  // A step scrolls to its moment: the start for the first, the middle of its third for the others.
  const go = (j: number) => {
    const s = section.current
    const p = pin.current
    if (!s || !p) return
    const span = s.offsetHeight - p.offsetHeight
    const at = j === 0 ? 0 : j / 3 + 1 / 6
    smoothScrollTo(s.getBoundingClientRect().top + window.scrollY - BAR + span * at)
  }

  return (
    <section
      ref={section}
      aria-labelledby="why-title"
      id="why"
      className="relative mx-auto max-w-[1280px] px-5 pt-24 lg:mt-12 lg:h-[250dvh] lg:scroll-mt-16 lg:px-8 lg:pt-0"
    >
      <div ref={pin} className="lg:sticky lg:top-16 lg:flex lg:h-[calc(100dvh-4rem)] lg:flex-col lg:justify-center">
        {/* Below 1280 px the rail goes under the lede, so neither title wraps. */}
        <div className="flex items-end justify-between gap-10 max-xl:flex-col max-xl:items-start max-xl:gap-7">
          <SectionHead id="why-title" title={t.title} lede={t.lede} mobileLede={t.mobileLede} />
          <nav aria-label={t.rail} className="relative mb-1.5 grid w-[400px] shrink-0 grid-cols-3 max-lg:hidden">
            <span aria-hidden="true" className="absolute inset-x-[7px] top-[6px] h-0.5 rounded-full bg-card-2" />
            <span ref={fill} aria-hidden="true" className="absolute top-[6px] left-[7px] h-0.5 w-[calc((100%-14px)*var(--f,0))] rounded-full bg-accent" />
            {t.moments.map((m, j) => (
              <button
                key={m.step}
                ref={(el) => void (steps.current[j] = el)}
                type="button"
                aria-current={run.i === j ? "step" : undefined}
                onClick={() => go(j)}
                className={cn(
                  "group relative pt-[22px] pb-1 text-[14px] font-medium text-muted transition-colors duration-200 ease-out-soft hover:text-fg aria-[current]:text-fg",
                  j === 0 ? "text-left" : j === 1 ? "text-center" : "text-right"
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute top-0 size-3.5 rounded-full bg-page shadow-[inset_0_0_0_2px_var(--color-card-2)] transition-[background-color,box-shadow] duration-200 ease-out-soft group-data-[lit]:bg-accent group-data-[lit]:shadow-[0_0_0_4px_var(--color-accent-pale)]",
                    j === 0 ? "left-0" : j === 1 ? "left-[calc(50%-7px)]" : "right-0"
                  )}
                />
                {m.step}
              </button>
            ))}
          </nav>
        </div>

        {/* For screen readers, the three comparisons as text; the board is the picture of them. */}
        <ul className="sr-only">
          {t.moments.map((m) => (
            <li key={m.step}>
              {m.step}. {t.cloud[0]}: {m.cloud}. {t.own}: {m.own}.
            </li>
          ))}
        </ul>

        <div aria-hidden="true" className="mt-7 lg:mt-[clamp(22px,4dvh,40px)] lg:grid lg:grid-cols-2 lg:gap-3">
          <div className="rounded-panel bg-card px-[26px] pt-5 max-lg:hidden lg:[grid-area:1/1]">
            <p className="flex items-baseline gap-2.5 text-[15px] font-semibold">
              {t.cloud[0]}
              <small className="text-[13px] font-normal text-muted">{t.cloud[1]}</small>
            </p>
          </div>
          <div className="rounded-panel bg-accent-pale px-[26px] pt-5 max-lg:hidden lg:[grid-area:1/2]">
            <p className="flex items-center gap-2.5 text-[15px] font-semibold">
              <LlmopsMark className="h-3.5 w-auto shrink-0" />
              {t.own}
            </p>
          </div>
          <div className="flex flex-col gap-[30px] lg:grid lg:gap-0 lg:pt-[52px] lg:[grid-area:1/1/2/3]">
            {t.moments.map((m, i) => (
              <MomentView
                key={i}
                lang={lang}
                i={i}
                m={m}
                on={run.i === i}
                desktop={desktop}
                desktopPlay={pinInView && run.i === i}
                token={run.tokens[i]}
                still={still}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
