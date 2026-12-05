"use client"

import { useEffect, useState } from "react"
import { Building2, Check, Globe, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { num, type Lang } from "@/lib/i18n"
import { useInView, useReducedMotion } from "@/components/home/shared"
import { SectionHead } from "@/components/home/section-head"

/*
 * The problem, then the answer, in one picture: the same customer question
 * to the same open model, before and after it was taught the support team's
 * own answers (the support-faq dataset the hero's run uses). The general
 * answers are the kind a model gives when it does not know the company:
 * polite, vague, or confidently made up. Illustrative, with no client names.
 */

type Item = { q: string; general: string; generalNote: string; trained: string; trainedNote: string }

const COPY: Record<
  Lang,
  { title: [string, string]; lede: string; mobileLede: string; asks: string; general: [string, string]; trained: [string, string]; items: Item[] }
> = {
  en: {
    title: ["A general model doesn’t", "know your business."],
    lede: `Same question, same model. The only difference is ${num("en", 2140)} answers from your own team.`,
    mobileLede: "Same question, same model, plus your team’s answers.",
    asks: "A customer asks",
    general: ["General AI model", "Qwen3-4B, as downloaded"],
    trained: ["Same model, taught your answers", `+ support-faq · ${num("en", 2140)} examples`],
    items: [
      {
        q: "Can I cancel after it ships?",
        general: "Cancellation policies vary by store. Please check the seller’s terms or contact customer service for help.",
        generalNote: "Vague, not your policy",
        trained: "Not after it ships, but you can return it within 30 days of delivery. Open the order, then Return item.",
        trainedNote: "Your policy, in your words",
      },
      {
        q: "Do you have a phone line?",
        general: "Yes! You can call our customer service team. The number is usually on the Contact page.",
        generalNote: "Made up: you have no phone line",
        trained: "Not yet. Chat and email are answered every day.",
        trainedNote: "Correct, from your answers",
      },
      {
        q: "What is the refund window?",
        general: "Most stores offer refunds within 14 to 30 days. The exact window depends on the seller.",
        generalNote: "A guess, not your rule",
        trained: "30 days from delivery, for unused items.",
        trainedNote: "Exact, from your answers",
      },
    ],
  },
  id: {
    title: ["Model umum tidak", "kenal bisnis Anda."],
    lede: `Pertanyaan sama, model sama. Bedanya hanya ${num("id", 2140)} jawaban dari tim Anda sendiri.`,
    mobileLede: "Pertanyaan sama, model sama, plus jawaban tim Anda.",
    asks: "Pelanggan bertanya",
    general: ["Model AI umum", "Qwen3-4B, apa adanya"],
    trained: ["Model yang sama, sudah diajari", `+ support-faq · ${num("id", 2140)} contoh`],
    items: [
      {
        q: "Bisa batal setelah dikirim?",
        general: "Kebijakan pembatalan berbeda di setiap toko. Silakan cek ketentuan penjual atau hubungi customer service.",
        generalNote: "Umum, bukan kebijakan Anda",
        trained: "Tidak bisa setelah dikirim, tapi Anda bisa retur dalam 30 hari sejak diterima. Buka pesanan, lalu Retur barang.",
        trainedNote: "Kebijakan Anda, gaya Anda",
      },
      {
        q: "Ada layanan telepon?",
        general: "Ada! Anda bisa menelepon tim customer service kami. Nomornya biasanya ada di halaman Kontak.",
        generalNote: "Mengarang: Anda tidak punya telepon",
        trained: "Belum ada. Chat dan email dibalas setiap hari.",
        trainedNote: "Benar, sesuai jawaban Anda",
      },
      {
        q: "Berapa lama batas refund?",
        general: "Kebanyakan toko menerima refund dalam 14 sampai 30 hari, tergantung penjualnya.",
        generalNote: "Tebakan, bukan aturan Anda",
        trained: "30 hari sejak barang diterima, untuk barang yang belum dipakai.",
        trainedNote: "Tepat, sesuai jawaban Anda",
      },
    ],
  },
}

const NEXT_MS = 6500

function Answer({
  kind,
  label,
  sub,
  text,
  note,
  typing,
}: {
  kind: "general" | "trained"
  label: string
  sub: string
  text: string
  note: string
  typing: boolean
}) {
  const good = kind === "trained"
  const Icon = good ? Building2 : Globe
  return (
    <div className="flex flex-col gap-4 rounded-card bg-white p-4 sm:p-5">
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className={cn("grid size-9 shrink-0 place-items-center rounded-full", good ? "bg-accent-pale text-accent-ink" : "bg-card-2 text-muted")}>
          <Icon className="size-[18px]" strokeWidth={1.8} />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-[15px] font-semibold">{label}</span>
          <span className="block truncate text-[12.5px] text-muted">{sub}</span>
        </span>
      </div>
      <div className="min-h-[124px] sm:min-h-[100px] lg:min-h-[80px]">
        {typing ? (
          <span aria-hidden="true" className={cn("inline-flex h-11 items-center gap-1 rounded-2xl rounded-tl-md px-4", good ? "bg-accent-pale" : "bg-card")}>
            {[0, 1, 2].map((i) => (
              <span key={i} className="ll-dot size-1.5 rounded-full bg-faint" style={{ animationDelay: `${i * 0.16}s` }} />
            ))}
          </span>
        ) : (
          <p className={cn("ll-in rounded-2xl rounded-tl-md px-4 py-3 text-[15.5px] leading-[1.5] sm:text-[16px]", good ? "bg-accent-pale text-fg" : "bg-card text-fg-soft")}>{text}</p>
        )}
      </div>
      <p
        className={cn(
          "inline-flex items-center gap-1.5 self-start rounded-full py-1 pr-3 pl-2 text-[13px] font-medium whitespace-nowrap transition-opacity duration-300",
          good ? "bg-ok-pale text-ok" : "bg-err-pale text-err",
          typing && "opacity-0"
        )}
      >
        {good ? <Check aria-hidden="true" className="size-3.5" strokeWidth={2.6} /> : <X aria-hidden="true" className="size-3.5" strokeWidth={2.6} />}
        {note}
      </p>
    </div>
  )
}

export function ExampleSection({ lang }: { lang: Lang }) {
  const t = COPY[lang]
  const [active, setActive] = useState(0)
  const [picked, setPicked] = useState(false)
  const [paused, setPaused] = useState(false)
  const [typing, setTyping] = useState<"none" | "general" | "trained">("none")
  const [ref, inView] = useInView<HTMLDivElement>(0.35)
  const reduced = useReducedMotion()

  // Cycle through the questions while on screen, until the visitor picks one.
  useEffect(() => {
    if (!inView || paused || picked || reduced) return
    const id = window.setTimeout(() => setActive((a) => (a + 1) % t.items.length), NEXT_MS)
    return () => window.clearTimeout(id)
  }, [active, inView, paused, picked, reduced, t.items.length])

  // Each answer arrives like a chat reply: a moment of typing, general first.
  // It plays when the section first comes into view and on each new question.
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    if (inView) setSeen(true)
  }, [inView])
  useEffect(() => {
    if (reduced || !seen) {
      setTyping("none")
      return
    }
    setTyping("general")
    const a = window.setTimeout(() => setTyping("trained"), 550)
    const b = window.setTimeout(() => setTyping("none"), 1100)
    return () => {
      window.clearTimeout(a)
      window.clearTimeout(b)
    }
  }, [active, seen, reduced])

  const item = t.items[active]
  return (
    <section aria-labelledby="example-title" id="example" className="mx-auto max-w-[1280px] px-5 pt-24 lg:px-8 lg:pt-32">
      <SectionHead
        id="example-title"
        title={
          <>
            {t.title[0]}
            <br className="max-sm:hidden" /> {t.title[1]}
          </>
        }
        lede={t.lede}
        mobileLede={t.mobileLede}
      />
      <div ref={ref} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} className="mt-10 rounded-panel bg-card p-3 sm:p-6 lg:p-8">
        <div className="flex flex-col gap-2.5 px-1 pt-1 sm:flex-row sm:items-center sm:gap-4 sm:px-0 sm:pt-0">
          <p className="shrink-0 text-[13px] font-medium text-muted">{t.asks}</p>
          <div role="group" aria-label={t.asks} className="flex flex-wrap gap-2">
            {t.items.map((x, i) => (
              <button
                key={x.q}
                type="button"
                aria-pressed={i === active}
                onClick={() => {
                  setActive(i)
                  setPicked(true)
                }}
                className={cn(
                  "h-9 rounded-full rounded-br-md px-3.5 text-[14px] whitespace-nowrap transition-[background-color,color,box-shadow] duration-200 ease-out-soft active:scale-[0.98]",
                  i === active ? "bg-navy font-medium text-white" : "bg-white text-fg-soft hover:bg-card-2"
                )}
              >
                {x.q}
              </button>
            ))}
          </div>
        </div>
        <div aria-live="polite" className="mt-4 grid gap-3 lg:mt-5 lg:grid-cols-2">
          <Answer kind="general" label={t.general[0]} sub={t.general[1]} text={item.general} note={item.generalNote} typing={typing === "general"} key={`g${active}`} />
          <Answer
            kind="trained"
            label={t.trained[0]}
            sub={t.trained[1]}
            text={item.trained}
            note={item.trainedNote}
            typing={typing !== "none"}
            key={`t${active}`}
          />
        </div>
      </div>
    </section>
  )
}
