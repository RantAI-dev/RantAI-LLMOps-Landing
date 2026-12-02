"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { Check } from "lucide-react"

import { LINKS } from "@/lib/site"
import { cn } from "@/lib/utils"
import { ChromeWindow, Console, PillLink, useInView, useReducedMotion } from "@/components/home/shared"
import {
  ADAPTER,
  DatasetMini,
  DatasetScreen,
  EvalMini,
  EvalScreen,
  FinetuneMini,
  FinetuneScreen,
  ServeMini,
  ServeScreen,
} from "@/components/home/run-screens"

const STEPS = [
  { title: "Dataset", detail: "support-faq.jsonl · 2,140 rows", page: "Dataset", path: "datasets" },
  { title: "Fine-tune", detail: "SFT · LoRA r16 on Qwen3-4B", page: "Fine-tune", path: "finetune" },
  { title: "Evaluate", detail: "Scored next to the base model", page: "Evals", path: "evals" },
  { title: "Serve", detail: `Attached to vLLM as ${ADAPTER}`, page: "Deployments", path: "serve" },
] as const

const STEP_MS = 5200

/**
 * The hero: one run, from a dataset to a live endpoint. The rail on the left
 * is the story (its line fills as the run moves on); the browser window on
 * the right is the real console at that step. It advances by itself while on
 * screen, pauses while the visitor points at the window, and every step can be
 * picked. Phones get the rail alone, with a small card under the active step.
 */
export function Hero() {
  const [step, setStep] = useState(0)
  const [paused, setPaused] = useState(false)
  const [k, setK] = useState(0)
  const [sectionRef, inView] = useInView<HTMLElement>(0.2)
  const reduced = useReducedMotion()
  const railRef = useRef<HTMLOListElement>(null)
  const [fill, setFill] = useState(0)

  // Auto-advance, only while the hero is on screen.
  useEffect(() => {
    if (!inView || paused || reduced) return
    const t = window.setTimeout(() => setStep((s) => (s + 1) % STEPS.length), STEP_MS)
    return () => window.clearTimeout(t)
  }, [step, inView, paused, reduced])

  // The fine-tune step runs: percent, loss and log tick up for ~4 s.
  useEffect(() => {
    if (step !== 1) return
    if (reduced) {
      setK(1)
      return
    }
    setK(0)
    const t0 = performance.now()
    const t = window.setInterval(() => {
      const v = Math.min(1, (performance.now() - t0) / 4200)
      setK(v)
      if (v >= 1) window.clearInterval(t)
    }, 120)
    return () => window.clearInterval(t)
  }, [step, reduced])

  // The rail's line reaches the active step's dot.
  useLayoutEffect(() => {
    const rail = railRef.current
    if (!rail) return
    const measure = () => {
      const items = rail.querySelectorAll<HTMLElement>("[data-step]")
      if (items.length) setFill(items[step].offsetTop - items[0].offsetTop)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(rail)
    return () => ro.disconnect()
  }, [step])

  // The loss line draws once the screen is up.
  const [draw, setDraw] = useState(false)
  useEffect(() => {
    setDraw(false)
    if (step !== 1) return
    const f = requestAnimationFrame(() => requestAnimationFrame(() => setDraw(true)))
    return () => cancelAnimationFrame(f)
  }, [step])

  const s = STEPS[step]
  const minis = [<DatasetMini key="d" />, <FinetuneMini key="f" draw={draw} />, <EvalMini key="e" />, <ServeMini key="s" />]

  return (
    <section
      ref={sectionRef}
      aria-labelledby="hero-title"
      className="mx-auto grid max-w-[1280px] items-center gap-0 px-5 pt-6 pb-2 lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-[380px_minmax(0,1fr)] lg:gap-10 lg:px-8 lg:pt-6 lg:pb-10 xl:grid-cols-[440px_minmax(0,1fr)] xl:gap-14"
    >
      <div>
        <p className="text-sm font-medium text-muted">LLMOps for open models</p>
        <h1 id="hero-title" className="mt-3 text-[2.5rem] leading-[1.02] font-semibold tracking-[-0.05em] lg:text-[2.875rem] xl:text-[3.125rem]">
          Your data in.
          <br />
          Your model out.
        </h1>
        <p className="mt-4 text-[16px] leading-normal text-pretty text-muted lg:text-[17px]">
          <span className="lg:hidden">Fine-tune, test and serve open models on your own GPU server.</span>
          <span className="max-lg:hidden">Fine-tune, evaluate and serve open models on your own GPU server, from one console.</span>
        </p>
        <div data-hero-cta className="mt-6 flex gap-2.5">
          <PillLink href={LINKS.talk} className="max-lg:flex-1">
            Talk to us
          </PillLink>
          <PillLink href="#methods" variant="outline" icon="none" className="max-lg:flex-1">
            How it works
          </PillLink>
        </div>
        <p className="mt-3 text-[13px] text-muted">
          Self-hosted<span className="mx-2 opacity-50">·</span>Data from disk, S3 or Hugging Face
        </p>

        <ol
          ref={railRef}
          aria-label="One run, four steps"
          className="relative mt-8 lg:mt-9"
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <span aria-hidden="true" className="absolute top-[22px] bottom-[22px] left-[15px] w-0.5 rounded-full bg-card-2" />
          <span
            aria-hidden="true"
            className="absolute top-[22px] left-[15px] w-0.5 rounded-full bg-accent transition-[height] duration-700 ease-out-soft"
            style={{ height: fill }}
          />
          {STEPS.map((st, i) => {
            const on = i === step
            const done = i < step
            return (
              <li key={st.title} data-step>
                <button
                  type="button"
                  aria-current={on ? "step" : undefined}
                  onClick={() => setStep(i)}
                  className="group grid w-full grid-cols-[32px_minmax(0,1fr)] gap-3.5 rounded-xl py-1.5 pr-2 text-left"
                >
                  <span
                    className={cn(
                      "relative z-[1] grid size-8 place-items-center rounded-full text-[13px] font-semibold transition-[background-color,color,box-shadow] duration-300",
                      done && "bg-accent text-white",
                      on && "bg-page text-accent-ink shadow-[inset_0_0_0_2px_var(--color-accent)]",
                      !done && !on && "bg-page text-muted shadow-[inset_0_0_0_2px_var(--color-card-2)] group-hover:text-fg"
                    )}
                  >
                    {done ? <Check aria-hidden="true" className="size-[15px]" strokeWidth={2.8} /> : i + 1}
                    {on && !reduced && <span aria-hidden="true" className="ll-ping absolute -inset-[5px] rounded-full shadow-[0_0_0_3px_rgb(91_63_209/0.25)]" />}
                  </span>
                  <span className="min-w-0 pt-0.5">
                    <span className={cn("block text-[15px] font-medium transition-colors", !on && "group-hover:text-accent-ink")}>{st.title}</span>
                    <span className="block truncate text-[13px] text-muted">{st.detail}</span>
                  </span>
                </button>
                {on && (
                  <div className="app-ui ll-in mt-1 mb-2 ml-[46px] rounded-card bg-card! p-3.5 text-[12.5px] lg:hidden">
                    {minis[i]}
                  </div>
                )}
              </li>
            )
          })}
        </ol>
      </div>

      <div className="max-lg:hidden" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        <ChromeWindow title={`${s.page} · RantAI LLMOps`} path={s.path} className="h-[min(600px,calc(100dvh-8.5rem))] min-h-[520px]">
          <Console active={s.page}>
            <div key={step} className="ll-in flex flex-col gap-3">
              {step === 0 && <DatasetScreen />}
              {step === 1 && <FinetuneScreen k={k} draw={draw} />}
              {step === 2 && <EvalScreen />}
              {step === 3 && <ServeScreen />}
            </div>
          </Console>
        </ChromeWindow>
      </div>
    </section>
  )
}
