"use client"

import { useState } from "react"

import { cn } from "@/lib/utils"
import { useInView } from "@/components/home/shared"
import { SectionHead } from "@/components/home/section-head"

/*
 * Retention (RantAI-LLMOps src/modules/evals/components/retention-view.tsx):
 * each benchmark scored on the base model and on the fine-tune, with the
 * app's verdicts "kept" and "DROPPED" and its banners "Base capability
 * retained / dropped". Two sample runs on the same data show what the view is
 * for: the longer run learned the answers and lost general skill.
 */

const RUNS = [
  {
    label: "support-faq · 1 epoch",
    short: "1 epoch",
    rows: [
      ["arc_easy", 71.2, 71.0],
      ["winogrande", 64.8, 65.3],
      ["hellaswag", 52.4, 52.0],
    ] as [string, number, number][],
  },
  {
    label: "support-faq · 4 epochs",
    short: "4 epochs",
    rows: [
      ["arc_easy", 71.2, 70.6],
      ["winogrande", 64.8, 63.9],
      ["hellaswag", 52.4, 45.1],
    ] as [string, number, number][],
  },
]

const width = (v: number) => `${(v / 80) * 84}%`

export function RetentionSection() {
  const [run, setRun] = useState(0)
  const [ref, inView] = useInView<HTMLDivElement>(0.35, true)
  const rows = RUNS[run].rows
  const kept = rows.filter(([, b, f]) => f - b >= -2).length
  const ok = kept === rows.length

  return (
    <section aria-labelledby="evals-title" id="evals" className="mx-auto max-w-[1280px] px-5 pt-24 lg:px-8 lg:pt-32">
      <SectionHead
        id="evals-title"
        title="Check it didn’t forget."
        lede="Every fine-tune is scored next to its base model, so a lost skill shows up before you ship."
        mobileLede="Each fine-tune is scored next to its base model."
      />
      <div ref={ref} className="mt-10 grid gap-3 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="rounded-panel bg-card px-4 py-5 sm:px-8 sm:py-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium">Retention · 3 benchmarks</p>
            <div role="group" aria-label="Fine-tune run" className="inline-flex gap-0.5 rounded-full bg-white p-[3px]">
              {RUNS.map((r, i) => (
                <button
                  key={r.label}
                  type="button"
                  aria-pressed={i === run}
                  onClick={() => setRun(i)}
                  className={cn(
                    "h-8 rounded-full px-3.5 text-[13px] whitespace-nowrap transition-colors duration-200",
                    i === run ? "bg-accent-pale font-medium text-accent-ink" : "text-muted hover:text-fg"
                  )}
                >
                  <span className="sm:hidden">{r.short}</span>
                  <span className="max-sm:hidden">{r.label}</span>
                </button>
              ))}
            </div>
          </div>

          <ul className="mt-4">
            {rows.map(([name, base, ft], i) => {
              const d = ft - base
              const drop = d < -2
              return (
                <li key={name} className={cn("grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2.5 py-3.5 sm:grid-cols-[110px_minmax(0,1fr)_130px]", i > 0 && "border-t border-fg/[0.07]")}>
                  <span className="text-sm font-medium">{name}</span>
                  <span className="col-span-2 grid gap-1.5 max-sm:row-start-2 sm:col-span-1">
                    {(
                      [
                        [base, "bg-line", "Base"],
                        [ft, drop ? "bg-err" : "bg-accent", "Fine-tune"],
                      ] as const
                    ).map(([v, bar, who]) => (
                      <span key={who} className="relative block h-3">
                        <span
                          className={cn("absolute inset-y-0 left-0 rounded-[4px] transition-[width] duration-[900ms] ease-out-soft", bar)}
                          style={{ width: inView ? width(v) : 0 }}
                        />
                        <span
                          className="absolute top-1/2 -translate-y-1/2 pl-2 text-[11px] whitespace-nowrap text-muted tabular-nums transition-[left] duration-[900ms] ease-out-soft"
                          style={{ left: inView ? width(v) : 0 }}
                        >
                          <span className="sr-only">{who} </span>
                          {v.toFixed(1)}%
                        </span>
                      </span>
                    ))}
                  </span>
                  <span
                    className={cn(
                      "justify-self-end rounded-full px-2.5 py-1 text-[12.5px] font-semibold whitespace-nowrap tabular-nums transition-colors max-sm:col-start-2 max-sm:row-start-1",
                      drop ? "bg-err-pale text-err" : "bg-ok-pale text-ok"
                    )}
                  >
                    {drop ? `${d.toFixed(1)} · DROPPED` : "kept"}
                  </span>
                </li>
              )
            })}
          </ul>
          <p className="mt-3 flex gap-5 text-[12px] text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-line" />
              Base model
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-accent" />
              Fine-tune
            </span>
          </p>
        </div>

        <div aria-live="polite" className="flex flex-col justify-between gap-6 rounded-panel bg-navy p-6 text-white sm:p-7">
          <span className="inline-flex items-center gap-2 self-start rounded-full bg-white/[0.08] px-3 py-1.5 text-sm font-medium">
            <span aria-hidden="true" className={cn("size-2 rounded-full", ok ? "bg-[#4ade80]" : "bg-[#f87171]")} />
            {ok ? "Base capability retained" : "Base capability dropped"}
          </span>
          <div>
            <p className="text-[3rem] leading-none font-semibold tracking-[-0.05em] tabular-nums sm:text-[4rem]">{kept} of 3</p>
            <p className="mt-3 text-[15px] leading-normal text-white/75">
              {ok
                ? "benchmarks kept. The adapter learned your answers without losing what the base model knew."
                : "benchmarks kept. Four epochs taught it the answers and cost it common sense. Ship the 1-epoch run."}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
