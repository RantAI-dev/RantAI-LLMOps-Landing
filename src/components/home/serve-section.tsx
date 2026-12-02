"use client"

import { useState } from "react"

import { cn } from "@/lib/utils"
import { CODE } from "@/components/home/shared"
import { SectionHead } from "@/components/home/section-head"
import { BASE_MODEL } from "@/components/home/run-screens"

/*
 * Serving (RantAI-LLMOps README "Serving" and the adapter manager): one base
 * model on vLLM or SGLang, several LoRA adapters attached and detached at
 * runtime, and apps pick one per request with the OpenAI `model` field.
 * Detaching an adapter takes its name off the list an app can call.
 */

type Adapter = { name: string; size: string; on: boolean }

const START: Adapter[] = [
  { name: "support-faq", size: "64 MB", on: true },
  { name: "contracts-summary", size: "64 MB", on: true },
  { name: "invoice-reader", size: "112 MB", on: false },
]

const REPLY: Record<string, string> = {
  base: "You can usually change it in your account settings. Contact support if you need help.",
  "support-faq": "Yes, until the order ships. Open the order, then Edit address.",
  "contracts-summary": "The contract allows address changes with written notice, clause 4.2.",
  "invoice-reader": "Send the invoice image and I will read the address field.",
}

export function ServeSection() {
  const [adapters, setAdapters] = useState(START)
  const [model, setModel] = useState("support-faq")
  const live = ["base", ...adapters.filter((a) => a.on).map((a) => a.name)]
  const current = live.includes(model) ? model : "base"

  const toggle = (name: string) => {
    setAdapters((list) => list.map((a) => (a.name === name ? { ...a, on: !a.on } : a)))
    const a = adapters.find((x) => x.name === name)
    if (a && !a.on) setModel(name)
  }

  const key = <span className={CODE.key}>{current}</span>
  return (
    <section aria-labelledby="serve-title" id="serve" className="mx-auto max-w-[1280px] px-5 pt-24 lg:px-8 lg:pt-32">
      <SectionHead
        id="serve-title"
        title={
          <>
            One base model.
            <br />
            Many fine-tunes.
          </>
        }
        lede="Adapters attach to a running vLLM or SGLang, with no redeploy. Apps pick one by name."
        mobileLede="Adapters attach live, and apps pick one by name."
      />
      <div className="mt-10 grid gap-3 lg:grid-cols-[420px_minmax(0,1fr)]">
        <div className="rounded-panel bg-card p-4 sm:p-6">
          <p className="text-[13px] font-medium text-muted">LoRA adapters · attach and detach live</p>
          <div className="mt-3.5 flex items-center justify-between rounded-card bg-navy px-4 py-3.5 text-white">
            <span>
              <span className="block font-medium">{BASE_MODEL}</span>
              <span className="block text-[12px] text-white/65">Base model · vLLM</span>
            </span>
            <span className="text-[13px] text-white/75 tabular-nums">8.0 GB</span>
          </div>
          <ul className="mt-2 grid gap-2">
            {adapters.map((a) => (
              <li key={a.name}>
                <button
                  type="button"
                  role="switch"
                  aria-checked={a.on}
                  aria-label={`${a.name}, ${a.on ? "attached" : "detached"}`}
                  onClick={() => toggle(a.name)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-[12px] bg-white px-3.5 py-3 text-left transition-[opacity,transform] duration-200 ease-out-soft hover:translate-x-0.5",
                    !a.on && "bg-white/55 text-muted"
                  )}
                >
                  <span className="min-w-0 flex-1 truncate font-mono text-[13px]">{a.name}</span>
                  <span className="text-[12px] text-muted tabular-nums">{a.size}</span>
                  <span aria-hidden="true" className={cn("relative h-5 w-[34px] shrink-0 rounded-full transition-colors duration-200", a.on ? "bg-accent" : "bg-line")}>
                    <span className={cn("absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow-[0_1px_2px_rgb(0_0_0/0.2)] transition-transform duration-200 ease-out-soft", a.on && "translate-x-3.5")} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex min-w-0 flex-col gap-4 rounded-panel bg-fg p-4 font-mono text-[12px] leading-[1.7] text-[#e6e3f2] sm:p-6 sm:text-[13px]">
          <div role="group" aria-label="Model to call" className="flex flex-wrap gap-1.5">
            {["base", ...adapters.map((a) => a.name)].map((m) => {
              const can = live.includes(m)
              return (
                <button
                  key={m}
                  type="button"
                  disabled={!can}
                  aria-pressed={m === current}
                  onClick={() => setModel(m)}
                  className={cn(
                    "rounded-full px-3 py-1 text-[12px] transition-colors duration-200",
                    m === current ? "bg-[#b9a8ff] text-fg" : "bg-white/[0.07] text-[#c9c4dd] hover:bg-white/[0.12]",
                    !can && "cursor-not-allowed line-through opacity-40"
                  )}
                >
                  {m}
                </button>
              )
            })}
          </div>
          <pre className="m-0 break-words whitespace-pre-wrap">
            <code>
              <span className={CODE.prompt}>$</span> <span className={CODE.command}>curl</span>{" "}
              <span className={CODE.string}>
                <span className="sm:hidden">$LLMOPS</span>
                <span className="max-sm:hidden">https://llmops.internal</span>/v1/chat/completions
              </span>{" "}
              \{"\n"}
              {"  "}
              <span className={CODE.flag}>-H</span> <span className={CODE.string}>&quot;Authorization: Bearer $KEY&quot;</span> \{"\n"}
              {"  "}
              <span className={CODE.flag}>-d</span> <span className={CODE.string}>&apos;{"{"}&quot;model&quot;: &quot;</span>
              {key}
              <span className={CODE.string}>
                &quot;,{"\n"}
                {"       "}&quot;messages&quot;: [{"{"}&quot;role&quot;: &quot;user&quot;,{"\n"}
                {"         "}&quot;content&quot;: &quot;Can I change my delivery address?&quot;{"}"}]{"}"}&apos;
              </span>
            </code>
          </pre>
          <div aria-live="polite" className="border-t border-white/10 pt-4 font-sans text-[14px] leading-normal">
            <p className="mb-1.5 text-[12px] text-[#8c87a6]">{current} · vLLM</p>
            <p key={current} className="ll-in">
              {REPLY[current]}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
