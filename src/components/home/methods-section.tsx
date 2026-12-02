"use client"

import { useState } from "react"

import { cn } from "@/lib/utils"
import { useInView } from "@/components/home/shared"
import { SectionHead } from "@/components/home/section-head"

/*
 * The five training methods, as the Fine-tune form names and describes them
 * (RantAI-LLMOps src/modules/finetune/components/finetune-form.tsx). Each one
 * shows what a training row looks like and what the model does after, so the
 * illustration explains itself: input → LoRA → result.
 * - SFT and Vision train on the answer only (README "Completion-only loss";
 *   vision: "loss on the answer only, image tokens never trained").
 * - GRPO: <reasoning>…</reasoning><answer>…</answer>, rewarded when the answer matches.
 * - Decision (System One): typed answers with probabilities.
 */

function Bubble({ children, who, className }: { children: React.ReactNode; who: "user" | "model"; className?: string }) {
  return (
    <p
      className={cn(
        "max-w-[92%] rounded-xl px-3 py-2 text-[14px] leading-[1.45]",
        who === "user" ? "self-end bg-card-2 text-muted" : "bg-accent-pale text-fg shadow-[inset_0_0_0_1.5px_var(--color-accent)]",
        className
      )}
    >
      {children}
    </p>
  )
}

function Note({ children }: { children: React.ReactNode }) {
  return <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] font-medium text-muted">{children}</p>
}

function Key({ trained, children }: { trained?: boolean; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <span aria-hidden="true" className={cn("size-2 rounded-[2px]", trained ? "bg-accent" : "bg-line")} />
      {children}
    </span>
  )
}

function Doc({ total }: { total: string }) {
  return (
    <svg width="86" height="104" viewBox="0 0 86 104" aria-hidden="true" className="shrink-0">
      <rect x="1" y="1" width="84" height="102" rx="6" fill="#fff" stroke="var(--color-line)" />
      <rect x="10" y="12" width="40" height="6" rx="2" fill="var(--color-navy)" />
      <rect x="10" y="28" width="66" height="3" rx="1.5" fill="var(--color-line)" />
      <rect x="10" y="36" width="56" height="3" rx="1.5" fill="var(--color-line)" />
      <rect x="10" y="44" width="62" height="3" rx="1.5" fill="var(--color-line)" />
      <rect x="10" y="60" width="66" height="1" fill="var(--color-line)" />
      <rect x="10" y="70" width="24" height="5" rx="2" fill="var(--color-faint)" />
      <rect x={total.length > 7 ? 42 : 48} y="68" width={total.length > 7 ? 34 : 28} height="9" rx="2" fill="var(--color-accent)" />
    </svg>
  )
}

function Wave({ seed, faint }: { seed: number; faint?: boolean }) {
  return (
    <span aria-hidden="true" className="flex h-14 items-center gap-[3px]">
      {Array.from({ length: 34 }, (_, i) => (
        <span
          key={i}
          className={cn("ll-wave w-1 rounded-sm bg-navy", faint && "opacity-35")}
          style={{ height: 18 + Math.abs(Math.sin(i * seed)) * 38, animationDelay: `${(i % 7) * -0.15}s` }}
        />
      ))}
    </span>
  )
}

function Prob({ label, p, shown }: { label: string; p: number; shown: boolean }) {
  return (
    <p className="grid grid-cols-[64px_minmax(0,1fr)_40px] items-center gap-2.5 text-[13px]">
      <span className="font-mono text-[12.5px]">{label}</span>
      <span className="block h-2 overflow-hidden rounded-full bg-card-2">
        <span className="block h-full rounded-full bg-accent transition-[width] duration-700 ease-out-soft" style={{ width: shown ? `${p}%` : 0 }} />
      </span>
      <span className="text-right tabular-nums">0.{String(p).padStart(2, "0")}</span>
    </p>
  )
}

type Method = { title: string; desc: string; row: (shown: boolean) => React.ReactNode; after: (shown: boolean) => React.ReactNode }

const METHODS: Method[] = [
  {
    title: "SFT",
    desc: "Instruction tuning (prompt → completion)",
    row: () => (
      <>
        <Bubble who="user">Can I change my delivery address?</Bubble>
        <Bubble who="model">Yes, until the order ships. Open the order, then Edit address.</Bubble>
        <Note>
          <Key>prompt, not trained</Key>
          <Key trained>answer, trained</Key>
        </Note>
      </>
    ),
    after: () => (
      <>
        <Bubble who="user">Can I cancel after it ships?</Bubble>
        <Bubble who="model">Not after it ships, but you can return it within 30 days of delivery.</Bubble>
        <Note>Answers in your words and format</Note>
      </>
    ),
  },
  {
    title: "GRPO · RL",
    desc: "Reasoning that is rewarded for correct answers",
    row: () => (
      <>
        <Bubble who="user">A box holds 12 cups. How many boxes for 150 cups?</Bubble>
        <p className="rounded-xl bg-white px-3 py-2 text-[14px] shadow-[inset_0_0_0_1.5px_var(--color-card-2)]">
          answer: <b className="font-semibold">13</b>
        </p>
        <Note>Only the final answer is given</Note>
      </>
    ),
    after: () => (
      <>
        <Bubble who="model" className="font-mono text-[12.5px]">
          &lt;reasoning&gt;150 ÷ 12 = 12.5, round up&lt;/reasoning&gt;
          <br />
          &lt;answer&gt;13&lt;/answer&gt;
        </Bubble>
        <Note>Rewarded when the answer matches</Note>
      </>
    ),
  },
  {
    title: "TTS",
    desc: "Text-to-speech in a voice you train",
    row: () => (
      <>
        <Bubble who="user" className="self-start">
          “Your order is on its way.”
        </Bubble>
        <Wave seed={1.7} faint />
        <Note>Text with a recording of it</Note>
      </>
    ),
    after: () => (
      <>
        <Bubble who="user" className="self-start">
          “Thanks for waiting.”
        </Bubble>
        <Wave seed={1.3} />
        <Note>New lines in the trained voice</Note>
      </>
    ),
  },
  {
    title: "Decision",
    desc: "Typed answers with probabilities",
    row: () => (
      <>
        <Bubble who="user" className="self-start">
          “Order shipped yesterday, customer wants to cancel.”
        </Bubble>
        <Note>
          label <span className="rounded-full bg-navy px-2 py-0.5 text-[12px] text-white">return</span>
        </Note>
      </>
    ),
    after: (shown) => (
      <>
        <Prob label="return" p={91} shown={shown} />
        <Prob label="refund" p={6} shown={shown} />
        <Prob label="reply" p={3} shown={shown} />
        <Note>One label, with its probability</Note>
      </>
    ),
  },
  {
    title: "Vision",
    desc: "Image + text, on a vision-language model",
    row: () => (
      <>
        <div className="flex items-center gap-3">
          <Doc total="245,000" />
          <div className="grid flex-1 gap-2">
            <Bubble who="user" className="self-stretch">
              What is the total?
            </Bubble>
            <Bubble who="model">245,000</Bubble>
          </div>
        </div>
        <Note>
          <Key>image, never trained</Key>
          <Key trained>answer, trained</Key>
        </Note>
      </>
    ),
    after: () => (
      <>
        <div className="flex items-center gap-3">
          <Doc total="1,180,500" />
          <div className="grid flex-1 gap-2">
            <Bubble who="user" className="self-stretch">
              What is the total?
            </Bubble>
            <Bubble who="model">1,180,500</Bubble>
          </div>
        </div>
        <Note>Reads documents it never saw</Note>
      </>
    ),
  },
]

export function MethodsSection() {
  const [active, setActive] = useState(0)
  const [ref, inView] = useInView<HTMLDivElement>(0.3, true)
  const m = METHODS[active]
  return (
    <section aria-labelledby="methods-title" id="methods" className="mx-auto max-w-[1280px] px-5 pt-24 lg:px-8 lg:pt-32">
      <SectionHead
        id="methods-title"
        title={
          <>
            Teach it text, images
            <br className="max-sm:hidden" /> or decisions.
          </>
        }
        lede="Pick a method, bring rows like these, and get a LoRA adapter on your base model."
        mobileLede="Pick a method, bring rows like these, get an adapter."
      />
      <div role="group" aria-label="Training method" className="mt-10 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {METHODS.map((x, i) => (
          <button
            key={x.title}
            type="button"
            aria-pressed={i === active}
            onClick={() => setActive(i)}
            className={cn(
              "rounded-card px-4 py-3.5 text-left transition-[background-color,box-shadow,color] duration-200 ease-out-soft last:max-sm:col-span-2",
              i === active ? "bg-accent-pale text-accent-ink shadow-[inset_0_0_0_1.5px_var(--color-accent)]" : "bg-card hover:bg-card-2"
            )}
          >
            <span className="block text-[15px] font-semibold">{x.title}</span>
            <span className={cn("mt-0.5 block text-[12.5px] leading-[1.35] max-sm:hidden", i === active ? "text-accent-ink/80" : "text-muted")}>{x.desc}</span>
          </button>
        ))}
      </div>

      <div ref={ref} className="mt-3 grid items-center gap-3 rounded-panel bg-card p-4 sm:p-6 lg:min-h-[340px] lg:grid-cols-[minmax(0,1fr)_120px_minmax(0,1fr)] lg:p-10">
        <div key={`a${active}`} className="ll-in flex min-h-[200px] flex-col justify-center gap-2.5 rounded-card bg-white p-[18px]">
          <p className="text-[12px] font-medium text-muted">One training row</p>
          {m.row(inView)}
        </div>
        <div aria-hidden="true" className="flex items-center justify-center gap-2 text-center text-[12px] text-muted lg:flex-col">
          <span className="ll-flow h-5 w-0.5 lg:h-0.5 lg:w-full" />
          <span className="rounded-[10px] bg-navy px-2.5 py-2 text-[12px] font-medium whitespace-nowrap text-white">LoRA · {m.title}</span>
          <span className="ll-flow h-5 w-0.5 lg:h-0.5 lg:w-full" />
          <span className="max-lg:hidden">on your base model</span>
        </div>
        <div key={`b${active}`} className="ll-in flex min-h-[200px] flex-col justify-center gap-2.5 rounded-card bg-white p-[18px]">
          <p className="text-[12px] font-medium text-muted">After training</p>
          {m.after(inView)}
        </div>
      </div>
    </section>
  )
}
