"use client"

import { useEffect, useState } from "react"
import { Check } from "lucide-react"

import { CONTACT_EMAIL, LINKS } from "@/lib/site"
import { PillLink, useInView, useReducedMotion } from "@/components/home/shared"
import { cn } from "@/lib/utils"

const STEPS = ["Dataset", "Fine-tune", "Evaluate", "Serve"]

/**
 * The footer's call to action, LLMOps's own (DESIGN.md §5: designed per
 * product). It closes the page's story: the same four steps as the hero's
 * run, ticking through once more while the card is on screen.
 */
export function FooterCta() {
  const [ref, inView] = useInView<HTMLElement>(0.4)
  const reduced = useReducedMotion()
  const [done, setDone] = useState(STEPS.length)

  useEffect(() => {
    if (!inView || reduced) {
      setDone(STEPS.length)
      return
    }
    setDone(0)
    const t = window.setInterval(() => setDone((d) => (d >= STEPS.length + 2 ? 0 : d + 1)), 700)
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
          Bring one dataset.
          <br />
          Leave with your model.
        </h2>
        <p className="mt-3 max-w-[46ch] text-[16px] leading-relaxed text-white/70">We set LLMOps up on your GPU server and run the first fine-tune with you.</p>
        <ol aria-label="The four steps" className="mt-6 flex flex-wrap gap-2">
          {STEPS.map((s, i) => (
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
        <PillLink href={LINKS.talk} variant="light" className="max-sm:w-full">
          Talk to us
        </PillLink>
        <a href={LINKS.email} className="text-sm text-white/70 underline-offset-4 transition-colors hover:text-white hover:underline max-sm:self-center">
          {CONTACT_EMAIL}
        </a>
      </div>
    </section>
  )
}
