"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { ArrowDown, Table2 } from "lucide-react"

import { cn } from "@/lib/utils"
import { num, type Lang } from "@/lib/i18n"
import { Picks, useHold, useInView, useReducedMotion } from "@/components/home/shared"
import { SectionHead } from "@/components/home/section-head"

/*
 * The hero shows the effect; this section shows why. A taught model looks
 * nothing up when it answers: what it knows about the business came from the
 * examples it was trained on. So each fact in its answer is tied to the kind
 * of row in the team's training file that taught it. That is an explanation
 * of where the knowledge came from, not a feature of the product (a
 * fine-tuned model cannot cite its training rows).
 *
 * Every sentence of an answer holds at most one fact, so each fact gets one
 * number in the gutter, the same number as its source row, and the line from
 * that row ends at that number: lines never cross text. Rows and facts are
 * in the same order, so lines never cross each other either.
 *
 * Sample content, neutral and made up (no company names). `[text|r]` is a
 * fact and the index of the row it came from.
 */

type Row = { n: number; q: string; a: string }
type Item = { pick: string; q: string; answer: string[] }

const ROWS = 2140

const COPY: Record<
  Lang,
  {
    title: [string, string]
    lede: string
    mobileLede: string
    picks: string
    body: string
    file: string
    asks: string
    answers: string
    rows: Row[]
    items: Item[]
  }
> = {
  en: {
    title: ["It learned from your", "team’s answers."],
    lede: "It doesn’t look anything up when it answers. Every fact was learned from examples your team wrote, like these.",
    mobileLede: "Every fact was learned from your team’s examples.",
    picks: "Pick a question",
    body: "Where each fact in the answer came from",
    file: "Your team’s answers",
    asks: "A customer asks",
    answers: "Your model answers",
    rows: [
      { n: 104, q: "Can I cancel after it ships?", a: "Not after it ships, but you can return it." },
      { n: 112, q: "What is the refund window?", a: "30 days from delivery, for unused items." },
      { n: 113, q: "How do I return an item?", a: "Open the order, then tap Return item." },
      { n: 254, q: "Do you have a phone line?", a: "Not yet. We answer chat and email every day." },
      { n: 255, q: "When can I reach a person?", a: "In the app chat, every day from 8\u00a0am to 8\u00a0pm." },
      { n: 418, q: "When does my order ship?", a: "Orders placed before 2\u00a0pm ship the same day." },
      { n: 419, q: "Can I change my delivery address?", a: "Yes, until the order ships." },
    ],
    items: [
      {
        pick: "Cancelling",
        q: "Can I cancel after it ships?",
        answer: ["[Not after it ships|0], but you can return it.", "You have [30 days from delivery|1].", "[Open the order, then tap Return item|2]."],
      },
      {
        pick: "Phone line",
        q: "Is there a number I can call?",
        answer: ["[Not yet|3], but you can chat with us.", "Someone answers in the app chat [every day from 8\u00a0am to 8\u00a0pm|4]."],
      },
      {
        pick: "Shipping",
        q: "I ordered at 1\u00a0pm. When does it ship?",
        answer: ["[Today: orders placed before 2\u00a0pm ship the same day|5].", "[You can still change the address until then|6]."],
      },
    ],
  },
  id: {
    title: ["Ilmunya datang dari", "jawaban tim Anda."],
    lede: "Model tidak membuka dokumen apa pun saat menjawab. Semua faktanya dipelajari dari contoh yang ditulis tim Anda, seperti ini.",
    mobileLede: "Semua faktanya dipelajari dari contoh tim Anda.",
    picks: "Pilih pertanyaan",
    body: "Asal setiap fakta di jawaban",
    file: "Jawaban tim Anda",
    asks: "Pelanggan bertanya",
    answers: "Model Anda menjawab",
    rows: [
      { n: 104, q: "Bisa batal setelah dikirim?", a: "Tidak setelah dikirim, tapi bisa diretur." },
      { n: 112, q: "Berapa lama batas retur?", a: "30 hari sejak diterima, untuk barang yang belum dipakai." },
      { n: 113, q: "Bagaimana cara retur barang?", a: "Buka pesanan, lalu ketuk Retur barang." },
      { n: 254, q: "Ada layanan telepon?", a: "Belum ada. Chat dan email dibalas setiap hari." },
      { n: 255, q: "Kapan bisa bicara dengan orang?", a: "Lewat chat di aplikasi, setiap hari pukul 08.00–20.00." },
      { n: 418, q: "Kapan pesanan saya dikirim?", a: "Pesanan sebelum pukul 14.00 dikirim hari itu juga." },
      { n: 419, q: "Bisa ganti alamat pengiriman?", a: "Bisa, selama pesanan belum dikirim." },
    ],
    items: [
      {
        pick: "Pembatalan",
        q: "Bisa batal setelah dikirim?",
        answer: ["[Tidak bisa setelah dikirim|0], tapi barangnya bisa diretur.", "Batasnya [30 hari sejak barang diterima|1].", "[Buka pesanan, lalu ketuk Retur barang|2]."],
      },
      {
        pick: "Telepon",
        q: "Ada nomor yang bisa saya telepon?",
        answer: ["[Belum ada|3], tapi Anda bisa chat dengan kami.", "Tim kami membalas chat di aplikasi [setiap hari pukul 08.00–20.00|4]."],
      },
      {
        pick: "Pengiriman",
        q: "Saya pesan jam 13.00. Kapan dikirim?",
        answer: ["[Hari ini: pesanan sebelum pukul 14.00 dikirim hari itu juga|5].", "[Alamatnya masih bisa diganti sampai saat itu|6]."],
      },
    ],
  },
}

type Sentence = { pre: string; fact?: string; post: string; row?: number }

/** "[text|r]" → the text before, the fact, its row, the text after. */
function parse(s: string): Sentence {
  const m = s.match(/^(.*?)\[([^\]|]+)\|(\d+)\](.*)$/)
  return m ? { pre: m[1], fact: m[2], row: +m[3], post: m[4] } : { pre: s, post: "" }
}

const PARSED: Record<Lang, Sentence[][]> = {
  en: COPY.en.items.map((x) => x.answer.map(parse)),
  id: COPY.id.items.map((x) => x.answer.map(parse)),
}
/** The rows behind each answer, in fact order. */
const SOURCES: Record<Lang, number[][]> = {
  en: PARSED.en.map((ss) => ss.flatMap((s) => (s.row == null ? [] : [s.row]))),
  id: PARSED.id.map((ss) => ss.flatMap((s) => (s.row == null ? [] : [s.row]))),
}

const STEP_MS = 520
const HOLD_MS = 6000

/** A fact's number: lit together with its source row. */
function Badge({ n, lit }: { n: number; lit: boolean }) {
  return (
    <span
      className={cn(
        "grid size-[22px] shrink-0 place-items-center rounded-full text-[11.5px] font-semibold tabular-nums transition-[background-color,color] duration-300",
        lit ? "bg-accent text-white" : "bg-card-2 text-muted"
      )}
    >
      {n}
    </span>
  )
}

export function ExampleSection({ lang }: { lang: Lang }) {
  const t = COPY[lang]
  const parsed = PARSED[lang]
  const sources = SOURCES[lang]
  const reduced = useReducedMotion()
  const [bodyRef, inView] = useInView<HTMLDivElement>(0.3)

  const [cur, setCur] = useState(0)
  const [nonce, setNonce] = useState(0)
  // Facts lit so far. Without JS (and before the section is seen) all are lit.
  const [lit, setLit] = useState(sources[0].length)
  const [holding, setHolding] = useState<number | null>(null)
  const [paused, setPaused] = useState(false)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    if (inView) setSeen(true)
  }, [inView])

  // Each fact lights up with its source row, one after the other.
  useEffect(() => {
    const n = sources[cur].length
    setHolding(null)
    if (reduced) {
      setLit(n)
      return
    }
    if (!seen) return
    setLit(0)
    const timers = Array.from({ length: n }, (_, k) => window.setTimeout(() => setLit(k + 1), 450 + k * STEP_MS))
    timers.push(window.setTimeout(() => setHolding(Date.now()), 450 + n * STEP_MS))
    return () => timers.forEach((x) => window.clearTimeout(x))
  }, [cur, nonce, seen, reduced, sources])

  const bars = useRef<(HTMLSpanElement | null)[]>([])
  useHold(
    holding,
    HOLD_MS,
    holding != null && inView && !paused,
    () => setCur((c) => (c + 1) % t.items.length),
    () => bars.current[cur]
  )

  const pick = (i: number) => {
    setCur(i)
    setNonce((x) => x + 1)
  }

  // The lines, from each lit row to its fact's number (desktop only).
  const rowRefs = useRef<(HTMLDivElement | null)[]>([])
  const markRefs = useRef<Record<string, HTMLSpanElement | null>>({})
  const [paths, setPaths] = useState<{ key: string; d: string; x: number; y: number }[]>([])
  useLayoutEffect(() => {
    const body = bodyRef.current
    if (!body) return
    const mq = window.matchMedia("(min-width: 1024px)")
    const measure = () => {
      if (!mq.matches) return setPaths([])
      const b = body.getBoundingClientRect()
      const next = sources[cur].slice(0, lit).flatMap((row, k) => {
        const r = rowRefs.current[row]?.getBoundingClientRect()
        const m = markRefs.current[`${cur}-${k}`]?.getBoundingClientRect()
        if (!r || !m) return []
        const x1 = r.right - b.left + 6
        const y1 = r.top + r.height / 2 - b.top
        const x2 = m.left - b.left - 6
        const y2 = m.top + m.height / 2 - b.top
        const dx = (x2 - x1) / 2
        return [{ key: `${cur}-${k}`, d: `M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}`, x: x1, y: y1 }]
      })
      setPaths(next)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(body)
    document.fonts?.ready.then(measure)
    mq.addEventListener("change", measure)
    return () => {
      ro.disconnect()
      mq.removeEventListener("change", measure)
    }
  }, [bodyRef, cur, lit, sources])

  // One bright dot runs along the newest line, from the row to the fact.
  const svgRef = useRef<SVGSVGElement>(null)
  const dotRef = useRef<SVGCircleElement>(null)
  const newest = paths.at(-1)?.key
  useEffect(() => {
    const dot = dotRef.current
    const path = svgRef.current?.querySelector<SVGPathElement>(`path[data-k="${newest}"]`)
    if (!dot || !path || reduced) return
    const len = path.getTotalLength()
    const t0 = performance.now()
    let raf = 0
    const go = (now: number) => {
      const q = Math.min(1, (now - t0) / 650)
      const pt = path.getPointAtLength(len * (1 - Math.pow(1 - q, 3)))
      dot.setAttribute("cx", String(pt.x))
      dot.setAttribute("cy", String(pt.y))
      dot.style.opacity = q < 1 ? "1" : "0"
      if (q < 1) raf = requestAnimationFrame(go)
    }
    raf = requestAnimationFrame(go)
    return () => {
      cancelAnimationFrame(raf)
      dot.style.opacity = "0"
    }
  }, [newest, reduced])

  const litRows = new Map(sources[cur].slice(0, lit).map((row, k) => [row, k + 1]))

  return (
    <section aria-labelledby="example-title" id="example" className="mx-auto max-w-[1280px] px-5 pt-24 lg:px-8 lg:pt-32">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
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
        <Picks label={t.picks} items={t.items.map((x) => x.pick)} active={cur} onPick={pick} bars={bars} className="shrink-0 lg:mb-1" />
      </div>

      <div
        ref={bodyRef}
        role="group"
        aria-label={t.body}
        onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setPaused(false)}
        className="relative mt-8 flex flex-col gap-6 lg:mt-12 lg:grid lg:grid-cols-[minmax(0,400px)_minmax(64px,1fr)_minmax(0,540px)] lg:items-center xl:grid-cols-[440px_minmax(96px,1fr)_minmax(0,560px)]"
      >
        <svg ref={svgRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2] size-full overflow-visible max-lg:hidden">
          {paths.map((p) => (
            <g key={p.key}>
              <path
                data-k={p.key}
                d={p.d}
                pathLength={1}
                className={cn("fill-none stroke-accent/45 [stroke-linecap:round] [stroke-width:2]", !reduced && "ll-draw")}
              />
              <circle cx={p.x} cy={p.y} r={4} className="fill-accent" />
            </g>
          ))}
          <circle ref={dotRef} r={3.5} className="fill-accent" style={{ opacity: 0 }} />
        </svg>

        {/* The training file: one surface, rows set apart by space only. */}
        <div className="order-2 rounded-card bg-card px-3 pt-4 pb-3 lg:col-start-1 lg:row-start-1">
          <div className="flex items-center gap-2.5 px-2 pb-2.5">
            <span aria-hidden="true" className="grid size-[30px] place-items-center rounded-input bg-white text-accent-ink">
              <Table2 className="size-[15px]" strokeWidth={2} />
            </span>
            <b className="text-[14px] font-semibold">{t.file}</b>
            <small className="ml-auto text-[12.5px] text-muted tabular-nums max-lg:hidden">
              support-faq · {num(lang, ROWS)} {lang === "id" ? "baris" : "rows"}
            </small>
          </div>

          {/* Desktop: the file as it is, the rows behind this answer lit. */}
          <div className="flex flex-col gap-0.5 max-lg:hidden">
            {t.rows.map((r, i) => {
              const n = litRows.get(i)
              return (
                <div
                  key={r.n}
                  ref={(el) => {
                    rowRefs.current[i] = el
                  }}
                  className={cn(
                    "relative rounded-[10px] py-2 pr-2.5 pl-[42px] transition-[background-color,box-shadow,opacity] duration-300 ease-out-soft",
                    n ? "bg-white shadow-[0_10px_28px_-18px_rgb(58_40_150/0.35)]" : "opacity-55"
                  )}
                >
                  <span className="absolute top-2 left-2.5">
                    {n ? <Badge n={n} lit /> : <span className="block w-[22px] pt-px text-center text-[11px] text-faint tabular-nums">{r.n}</span>}
                  </span>
                  <small className="block text-[12.5px] text-muted">{r.q}</small>
                  <p className={cn("text-[14px] leading-[1.4]", n ? "text-fg" : "text-fg-soft")}>{r.a}</p>
                </div>
              )
            })}
            <p className="pt-2 pb-0.5 pl-[42px] text-[12.5px] text-faint tabular-nums">
              + {num(lang, ROWS - t.rows.length)} {lang === "id" ? "baris lainnya" : "more rows"}
            </p>
          </div>

          {/* Phone: only the rows behind this answer, in fact order. All answers share one cell. */}
          <div className="ll-stack lg:hidden">
            {sources.map((rows, q) => (
              <div key={q} aria-hidden={q !== cur} className={cn("flex flex-col gap-1", q !== cur && "invisible")}>
                {rows.map((row, k) => {
                  const r = t.rows[row]
                  const on = q === cur && k < lit
                  return (
                    <div key={row} className={cn("flex gap-3 rounded-[10px] p-2.5 transition-[background-color,box-shadow] duration-300", on && "bg-white shadow-[0_10px_28px_-18px_rgb(58_40_150/0.35)]")}>
                      <Badge n={k + 1} lit={on} />
                      <span className="min-w-0">
                        <small className="block text-[12.5px] text-muted">{r.q}</small>
                        <span className="block text-[14px] leading-[1.4]">{r.a}</span>
                      </span>
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>

        <ArrowDown aria-hidden="true" className="order-3 -my-3 size-5 self-center text-accent lg:hidden" strokeWidth={2} />

        <div className="contents lg:col-start-3 lg:row-start-1 lg:flex lg:flex-col lg:gap-8">
          <div className="order-1">
            <p className="text-[12.5px] font-medium text-muted">{t.asks}</p>
            <div className="ll-stack mt-1.5 text-[19px] leading-[1.3] font-semibold tracking-[-0.02em] lg:text-[22px]">
              {t.items.map((x, i) => (
                <p key={x.q} aria-hidden={i !== cur} className={cn("transition-opacity duration-300", i === cur ? "visible" : "invisible opacity-0")}>
                  {x.q}
                </p>
              ))}
            </div>
          </div>

          <div className="order-4">
            <p className="text-[12.5px] font-medium text-muted">{t.answers}</p>
            <div className="ll-stack mt-2 text-[19px] leading-[1.45] tracking-[-0.015em] lg:text-[23px]">
              {parsed.map((sentences, q) => {
                let k = -1
                return (
                  <div key={q} aria-hidden={q !== cur} className={cn("flex flex-col gap-1.5 transition-opacity duration-300 lg:gap-2", q === cur ? "visible" : "invisible opacity-0")}>
                    {sentences.map((s, j) => {
                      if (s.fact != null) k++
                      const idx = k
                      const on = s.fact != null && q === cur && idx < lit
                      return (
                        <p key={j} className="relative pl-8 text-balance lg:pl-9">
                          {s.fact != null && (
                            <span className="absolute top-0 left-0 flex h-[1.45em] items-center">
                              <span
                                ref={(el) => {
                                  markRefs.current[`${q}-${idx}`] = el
                                }}
                              >
                                <Badge n={idx + 1} lit={on} />
                              </span>
                            </span>
                          )}
                          {s.pre}
                          {s.fact != null && (
                            <mark
                              className={cn(
                                "-mx-[3px] rounded-[6px] px-[3px] [box-decoration-break:clone] transition-[background-color,color] duration-300 [-webkit-box-decoration-break:clone]",
                                on ? "bg-accent-pale text-accent-ink" : "bg-transparent text-inherit"
                              )}
                            >
                              {s.fact}
                            </mark>
                          )}
                          {s.post}
                        </p>
                      )
                    })}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
