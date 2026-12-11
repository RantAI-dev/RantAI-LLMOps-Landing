"use client"

import { useEffect, useState } from "react"
import { Check } from "lucide-react"

import { CONTACT_EMAIL, DEMO_URL, LINKS } from "@/lib/site"
import { PillLink, useInView, useReducedMotion } from "@/components/home/shared"
import { cn } from "@/lib/utils"
import type { Lang } from "@/lib/i18n"

const COPY = {
  en: {
    title: ["See it running", "with sample data."],
    lede: "Open the live demo: every screen is the real product, filled with sample data. When you are ready, we install it on your hardware and train your first model with you.",
    steps: ["Your examples", "Teach", "Check", "Use in your apps"],
    stepsLabel: "The four steps",
    talk: "Contact sales",
    demo: "Try the demo",
  },
  id: {
    title: ["Lihat langsung", "dengan data contoh."],
    lede: "Buka demo langsungnya: setiap layar adalah produk aslinya, berisi data contoh. Setelah siap, kami pasang di hardware Anda dan melatih model pertama bersama Anda.",
    steps: ["Contoh dari Anda", "Ajari", "Periksa", "Pakai di aplikasi"],
    stepsLabel: "Empat langkahnya",
    talk: "Hubungi sales",
    demo: "Coba demo",
  },
}
const STEP_COUNT = 4

/**
 * The footer's call to action, LLMOps's own (DESIGN.md §5: designed per
 * product). It closes the page's story: the same four steps as the hero's
 * run, ticking through once more while the card is on screen.
 */
export function FooterCta({ lang }: { lang: Lang }) {
  const t = COPY[lang]
  const [ref, inView] = useInView<HTMLElement>(0.4)
  const reduced = useReducedMotion()
  const [done, setDone] = useState(STEP_COUNT)

  useEffect(() => {
    if (!inView || reduced) {
      setDone(STEP_COUNT)
      return
    }
    setDone(0)
    const t = window.setInterval(() => setDone((d) => (d >= STEP_COUNT + 2 ? 0 : d + 1)), 700)
    return () => window.clearInterval(t)
  }, [inView, reduced])

  return (
    <section
      ref={ref}
      id="contact"
      aria-labelledby="footer-cta-title"
      className="grid gap-8 rounded-panel bg-navy px-5 py-10 text-white sm:px-10 md:py-14 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:px-16"
    >
      <div data-reveal>
        <h2 id="footer-cta-title" className="text-[1.625rem] leading-[1.06] font-semibold tracking-[-0.045em] whitespace-nowrap sm:text-[2.75rem]">
          {t.title[0]}
          <br />
          {t.title[1]}
        </h2>
        <p className="mt-3 max-w-[46ch] text-[16px] leading-relaxed text-white/70">{t.lede}</p>
        <ol aria-label={t.stepsLabel} className="mt-6 flex flex-wrap gap-2">
          {t.steps.map((s, i) => (
            <li
              key={s}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-full pr-3 pl-2 text-[13px] whitespace-nowrap transition-colors duration-300",
                i < done ? "bg-white/12 text-white" : "bg-white/[0.05] text-white/55"
              )}
            >
              <span className={cn("grid size-[18px] place-items-center rounded-full transition-colors duration-300", i < done ? "bg-[#b9a8ff] text-navy" : "bg-white/10 text-transparent")}>
                <Check aria-hidden="true" className="size-3" strokeWidth={3} />
              </span>
              {s}
            </li>
          ))}
        </ol>
      </div>
      <div data-reveal style={{ "--i": 1 } as React.CSSProperties} className="flex flex-col gap-3 sm:items-start lg:items-end">
        <PillLink href={DEMO_URL} variant="light" icon="external" external className="max-sm:w-full">
          {t.demo}
        </PillLink>
        <PillLink
          href={LINKS.talk}
          variant="outline"
          icon="none"
          className="border-white/25 text-white hover:border-white/50 hover:bg-white/10 max-sm:w-full"
        >
          {t.talk}
        </PillLink>
        <a href={LINKS.email} className="text-sm text-white/70 underline-offset-4 transition-colors hover:text-white hover:underline max-sm:self-center">
          {CONTACT_EMAIL}
        </a>
      </div>
    </section>
  )
}
