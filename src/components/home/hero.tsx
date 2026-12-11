"use client"

import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react"
import { Lock, Pause } from "lucide-react"

import { DEMO_URL, LINKS } from "@/lib/site"
import { num, type Lang } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import { LlmopsMark, Picks, PillLink, useHold, useInView, useReducedMotion } from "@/components/home/shared"

/*
 * The effect, in one picture: a customer's question, answered by the same
 * open model before and after it was taught the team's own examples. The
 * general answer blurs away and the taught one is written in its place, with
 * the facts that came from the team lit; under it, the old answer stays
 * faint with only its wrong detail struck. The example section below shows
 * where those facts came from.
 *
 * Sample content, neutral and made up (no company names). [brackets] mark the
 * detail that matters: struck in the general answer, lit in the taught one.
 */

type Q = { pick: string; q: string; n: number; gen: string; yours: string }

const COPY: Record<
  Lang,
  {
    eyebrow: string
    title: [string, string]
    lede: string
    mobileLede: string
    talk: string
    tryDemo: string
    demoNote: string
    spec: string[]
    note: [string, string]
    picks: string
    paused: string
    demo: string
    general: [string, string]
    yours: [string, string]
    teach: string
    before: string
    qs: Q[]
  }
> = {
  en: {
    eyebrow: "Private AI models for your organisation",
    title: ["Same question.", "Your answer."],
    lede: "Teach an open AI model with your own examples, so it answers the way your team does. Text, vision and speech, on your own server.",
    mobileLede: "Teach an AI model your team’s answers, on your own server.",
    talk: "Talk to us",
    tryDemo: "Try the demo",
    demoNote: "Live demo with sample data. No sign-up; the password is filled in for you.",
    spec: ["Your GPU", "Any open model", "OpenAI-compatible", "CPU and edge ready"],
    note: ["Self-hosted", "Your data stays on your server"],
    picks: "Pick a question",
    paused: "Paused",
    demo: "One question, answered before and after teaching",
    general: ["General model", "Qwen3-4B, as downloaded"],
    yours: ["Your model", "Same model + {n} of your examples"],
    teach: "Teach it your examples",
    before: "Before",
    qs: [
      {
        pick: "Returns",
        q: "Can I still return it after three weeks?",
        n: 2140,
        gen: "Probably not. Most stores take returns within [7 to 14 days]. Check the seller’s policy to be sure.",
        yours: "Yes. You have [30 days from delivery] for unused items. Open the order, then tap [Return item].",
      },
      {
        pick: "IT access",
        q: "How do I get VPN access?",
        n: 1310,
        gen: "Most companies use a VPN app. [Ask your IT department] which one to install and how to sign in.",
        yours: "Request it in the [IT portal, under Access → VPN]. Your manager approves it, usually [within a day].",
      },
      {
        pick: "Your terms",
        q: "What does “Tier B” mean on an order?",
        n: 860,
        gen: "Tier B usually means [a mid-level pricing plan]. The exact meaning depends on the company.",
        yours: "[A bulk order over 50 units]. It needs a [sales review] before it ships from the main warehouse.",
      },
    ],
  },
  id: {
    eyebrow: "Model AI privat untuk organisasi Anda",
    title: ["Pertanyaan sama.", "Jawaban Anda."],
    lede: "Ajari model AI open source dengan contoh dari tim Anda, agar menjawab seperti mereka. Teks, vision, dan suara, di server Anda sendiri.",
    mobileLede: "Ajari model AI jawaban tim Anda, di server Anda sendiri.",
    talk: "Hubungi kami",
    tryDemo: "Coba demo",
    demoNote: "Demo langsung dengan data contoh. Tanpa daftar; password sudah terisi untuk Anda.",
    spec: ["GPU Anda", "Model open source apa pun", "Kompatibel OpenAI", "Siap CPU dan edge"],
    note: ["Self-hosted", "Data tetap di server Anda"],
    picks: "Pilih pertanyaan",
    paused: "Dijeda",
    demo: "Satu pertanyaan, dijawab sebelum dan sesudah diajari",
    general: ["Model umum", "Qwen3-4B, apa adanya"],
    yours: ["Model Anda", "Model yang sama + {n} contoh Anda"],
    teach: "Ajari dengan contoh Anda",
    before: "Sebelumnya",
    qs: [
      {
        pick: "Retur",
        q: "Masih bisa retur setelah tiga minggu?",
        n: 2140,
        gen: "Sepertinya tidak. Kebanyakan toko menerima retur dalam [7 sampai 14 hari]. Cek kebijakan penjualnya dulu.",
        yours: "Bisa. Batasnya [30 hari sejak barang diterima], untuk barang yang belum dipakai. Buka pesanan, lalu ketuk [Retur barang].",
      },
      {
        pick: "Akses IT",
        q: "Bagaimana cara dapat akses VPN?",
        n: 1310,
        gen: "Kebanyakan kantor memakai aplikasi VPN. [Tanyakan ke tim IT] aplikasi mana yang dipasang dan cara masuknya.",
        yours: "Ajukan lewat [portal IT, menu Akses → VPN]. Atasan Anda yang menyetujui, biasanya [dalam satu hari].",
      },
      {
        pick: "Istilah Anda",
        q: "Apa arti “Tier B” di pesanan?",
        n: 860,
        gen: "Tier B biasanya berarti [paket harga tingkat menengah]. Artinya tergantung perusahaannya.",
        yours: "[Pesanan grosir di atas 50 unit]. Pesanan ini perlu [dicek tim sales] sebelum dikirim dari gudang utama.",
      },
    ],
  },
}

const WORD_MS = 45
const plain = (s: string) => s.replace(/[[\]]/g, "")
const wordCount = (s: string) => plain(s).split(/\s+/).length

/** The text as words that can be written in one by one; [brackets] become marks. */
function Words({ text }: { text: string }) {
  let i = 0
  return text
    .split(/(\[[^\]]+\])/)
    .filter(Boolean)
    .map((part, p) => {
      const words = part
        .replace(/^\[|\]$/g, "")
        .split(/(\s+)/)
        .map((w, j) =>
          !w || /^\s+$/.test(w) ? (
            w
          ) : (
            <span key={j} className="w" style={{ "--i": i++ } as CSSProperties}>
              {w}
            </span>
          )
        )
      return part.startsWith("[") ? <mark key={p}>{words}</mark> : <Fragment key={p}>{words}</Fragment>
    })
}

/** What the general model said, with only the wrong detail struck. */
function Struck({ text }: { text: string }) {
  return text.split(/(\[[^\]]+\])/).map((part, p) =>
    part.startsWith("[") ? (
      <s key={p} className="whitespace-nowrap decoration-err decoration-[1.5px]">
        {part.slice(1, -1)}
      </s>
    ) : (
      part
    )
  )
}

type Hold = { ms: number; bar: boolean; then: "teach" | "next" }

export function Hero({ lang }: { lang: Lang }) {
  const t = COPY[lang]
  const qs = t.qs
  const reduced = useReducedMotion()
  const [demoRef, inView] = useInView<HTMLDivElement>(0.2)

  // What is asked and who answers (the visitor or the loop changes these).
  // The page opens on the effect (also the still state without JS or motion):
  // the first question, already answered by the taught model.
  const [cur, setCur] = useState(0)
  const [taught, setTaught] = useState(true)
  const [nonce, setNonce] = useState(0)
  const manual = useRef(false)
  const [interacted, setInteracted] = useState(false)

  // How far the answer has been written.
  const [shown, setShown] = useState({ i: 0, taught: true })
  const [wordsIn, setWordsIn] = useState(true)
  const wordsInRef = useRef(true)
  const first = useRef(true)
  const [think, setThink] = useState(false)
  const [marks, setMarks] = useState(true)
  const [was, setWas] = useState(true)
  const [hold, setHold] = useState<Hold | null>(null)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    wordsInRef.current = wordsIn
  }, [wordsIn])

  // Write the current answer: the old one blurs away, a moment of thinking,
  // the words arrive, then the facts are marked. Then a pausable hold.
  useEffect(() => {
    let dead = false
    const timers: number[] = []
    const wait = (ms: number) => new Promise<void>((r) => timers.push(window.setTimeout(r, ms)))
    const text = taught ? qs[cur].yours : qs[cur].gen
    if (first.current) {
      first.current = false
      if (!reduced) setHold({ ms: 5200, bar: true, then: "next" })
      return
    }
    ;(async () => {
      setHold(null)
      setMarks(false)
      setWas(false)
      if (reduced) {
        setShown({ i: cur, taught })
        setThink(false)
        setWordsIn(true)
        setMarks(true)
        setWas(taught)
        return
      }
      if (wordsInRef.current) {
        setWordsIn(false)
        await wait(220)
        if (dead) return
      }
      setShown({ i: cur, taught })
      setThink(true)
      await wait(taught ? 420 : 600)
      if (dead) return
      setThink(false)
      setWordsIn(true)
      await wait(wordCount(text) * WORD_MS + 260)
      if (dead) return
      setMarks(true)
      if (taught) {
        await wait(350)
        if (dead) return
        setWas(true)
      }
      if (manual.current) setHold({ ms: 7000, bar: true, then: "next" })
      else setHold(taught ? { ms: 5200, bar: true, then: "next" } : { ms: 2400, bar: false, then: "teach" })
    })()
    return () => {
      dead = true
      timers.forEach((x) => window.clearTimeout(x))
    }
  }, [cur, taught, nonce, reduced, qs])

  // The hold runs only while the demo is on screen and not pointed at; the
  // active question's line fills as it runs.
  const bars = useRef<(HTMLSpanElement | null)[]>([])
  useHold(
    hold,
    hold?.ms ?? 0,
    !!hold && inView && !paused,
    () => {
      if (hold?.then === "teach") setTaught(true)
      else {
        manual.current = false
        setCur((c) => (c + 1) % qs.length)
        setTaught(false)
        setNonce((n) => n + 1)
      }
    },
    () => (hold?.bar ? bars.current[cur] : null)
  )

  // The example count counts to the new dataset's size.
  const countRef = useRef<HTMLSpanElement>(null)
  const countFrom = useRef(qs[0].n)
  useEffect(() => {
    const el = countRef.current
    const to = qs[cur].n
    const from = countFrom.current
    countFrom.current = to
    if (!el) return
    if (reduced || from === to) {
      el.textContent = num(lang, to)
      return
    }
    const t0 = performance.now()
    let raf = 0
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / 600)
      el.textContent = num(lang, Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))))
      if (k < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [cur, lang, reduced, qs])

  const pick = (i: number) => {
    manual.current = false
    setInteracted(true)
    setCur(i)
    setTaught(reduced)
    setNonce((n) => n + 1)
  }
  const flip = () => {
    manual.current = true
    setInteracted(true)
    setTaught((v) => !v)
  }

  const [yoursPre, yoursPost] = t.yours[1].split("{n}")

  return (
    <section
      aria-labelledby="hero-title"
      className="mx-auto grid max-w-[1280px] items-center gap-10 px-5 pt-7 lg:min-h-[calc(100dvh-4rem)] lg:grid-cols-[400px_minmax(0,1fr)] lg:gap-12 lg:px-8 lg:py-8 xl:grid-cols-[440px_minmax(0,1fr)] xl:gap-16"
    >
      <div>
        <p className="text-sm font-medium text-muted">{t.eyebrow}</p>
        <h1 id="hero-title" className="mt-3.5 text-[2.625rem] leading-[1.02] font-semibold tracking-[-0.05em] lg:text-[3.25rem] xl:text-[3.5rem]">
          {t.title[0]}
          <br />
          {t.title[1]}
        </h1>
        <p className="mt-4 text-[16px] leading-normal text-pretty text-muted lg:mt-5 lg:text-[17px]">
          <span className="lg:hidden">{t.mobileLede}</span>
          <span className="max-lg:hidden">{t.lede}</span>
        </p>
        <div data-hero-cta className="mt-6 flex gap-2.5 lg:mt-7">
          <PillLink href={DEMO_URL} icon="external" external className="max-lg:flex-1">
            {t.tryDemo}
          </PillLink>
          <PillLink href={LINKS.talk} variant="outline" icon="none" className="max-lg:flex-1">
            {t.talk}
          </PillLink>
        </div>
        <p className="mt-3 text-[13px] leading-normal text-muted">{t.demoNote}</p>
        <p className="mt-3.5 flex items-center gap-1.5 text-[13px] text-muted">
          <Lock aria-hidden="true" className="size-3.5 text-accent-ink" strokeWidth={2} />
          {t.note[0]}
          <span className="opacity-50">·</span>
          {t.note[1]}
        </p>
        <ul className="mt-5 flex flex-wrap gap-1.5">
          {t.spec.map((x) => (
            <li key={x} className="rounded-full bg-fg/5 px-2.5 py-1.5 text-[12.5px] font-medium text-fg-soft">
              {x}
            </li>
          ))}
        </ul>
      </div>

      <div
        ref={demoRef}
        role="group"
        aria-label={t.demo}
        className="flex min-w-0 flex-col gap-4"
        onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setPaused(false)}
      >
        <div className="flex items-center gap-1.5">
          <Picks label={t.picks} items={qs.map((x) => x.pick)} active={cur} onPick={pick} bars={bars} className="max-lg:flex-1" />
          <span
            aria-hidden="true"
            className={cn(
              "ml-auto inline-flex items-center gap-1.5 text-[12.5px] text-faint transition-opacity duration-200 max-lg:hidden",
              paused && hold && !reduced ? "opacity-100" : "opacity-0"
            )}
          >
            <Pause className="size-3 fill-current" strokeWidth={0} />
            {t.paused}
          </span>
        </div>

        <div className="flex flex-col gap-5 lg:gap-6 lg:rounded-panel lg:bg-card lg:p-7 xl:p-8">
          {/* The customer's question. Every bubble shares one cell, so the row keeps the tallest height. */}
          <div className="ll-stack items-start justify-items-end">
            {qs.map((x, i) => (
              <p
                key={x.q}
                aria-hidden={i !== cur}
                className={cn(
                  "max-w-[88%] origin-bottom-right rounded-[22px] rounded-br-md bg-navy px-4 py-3 text-[16px] leading-[1.4] text-white transition-[opacity,transform,visibility] duration-250 ease-out-soft lg:max-w-[80%] lg:px-5 lg:py-3.5 lg:text-[18px]",
                  i === cur ? "visible" : "invisible translate-y-1.5 scale-[0.97] opacity-0"
                )}
              >
                {x.q}
              </p>
            ))}
          </div>

          {/* Who answers: the switch is the cause, the answer below the effect. */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-3.5">
            <span
              aria-hidden="true"
              className={cn(
                "grid size-9 shrink-0 place-items-center rounded-full transition-colors duration-300 lg:size-10",
                taught ? "bg-accent-pale" : "bg-card-2 lg:bg-white"
              )}
            >
              <LlmopsMark className={cn("h-4 w-auto transition-[filter,opacity] duration-300", !taught && "opacity-45 grayscale")} />
            </span>
            <div className="ll-stack min-w-0">
              {[false, true].map((k) => (
                <div key={String(k)} aria-hidden={k !== taught} className={cn("transition-opacity duration-200", k === taught ? "visible" : "invisible opacity-0")}>
                  <b className="block text-[15px] font-semibold whitespace-nowrap">{k ? t.yours[0] : t.general[0]}</b>
                  <small className="mt-0.5 block text-[13px] whitespace-nowrap text-muted">
                    {k ? (
                      <>
                        {yoursPre}
                        <span ref={countRef} className="inline-block min-w-[4.2ch] text-right tabular-nums">
                          {num(lang, qs[0].n)}
                        </span>
                        {yoursPost}
                      </>
                    ) : (
                      t.general[1]
                    )}
                  </small>
                </div>
              ))}
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={taught}
              onClick={flip}
              className={cn(
                "inline-flex h-12 items-center gap-3 rounded-full pr-2 pl-[18px] text-[14px] font-medium whitespace-nowrap transition-[background-color,color,transform] duration-200 ease-out-soft active:scale-[0.98] max-lg:order-first max-lg:w-full max-lg:justify-between max-lg:h-[52px] lg:ml-auto",
                taught ? "bg-accent-pale text-accent-ink" : "bg-fg/5 text-fg-soft hover:bg-fg/8 lg:bg-white lg:hover:bg-white/70"
              )}
            >
              {t.teach}
              <span aria-hidden="true" className={cn("relative h-8 w-[52px] shrink-0 rounded-full transition-colors duration-250", taught ? "bg-accent" : "bg-faint/55")}>
                <span
                  className={cn(
                    "absolute top-[3px] left-[3px] size-[26px] rounded-full bg-white shadow-[0_1px_3px_rgb(13_11_24/0.25)] transition-transform duration-300 ease-out-soft",
                    taught && "translate-x-5"
                  )}
                />
              </span>
            </button>
          </div>

          {/* The answer, rewritten in place. All six versions share one cell: no jumps. */}
          <div className="ll-stack text-[19px] leading-[1.45] tracking-[-0.012em] lg:text-[clamp(22px,1.9vw,27px)] lg:leading-[1.42]" aria-live={interacted ? "polite" : "off"}>
            <span aria-hidden="true" className={cn("flex gap-1.5 self-start py-3.5 transition-opacity duration-150", think ? "opacity-100" : "opacity-0")}>
              {[0, 1, 2].map((i) => (
                <span key={i} className="ll-dot size-[7px] rounded-full bg-faint" style={{ animationDelay: `${i * 0.15}s` }} />
              ))}
            </span>
            {qs.map((x, i) =>
              [false, true].map((k) => {
                const on = shown.i === i && shown.taught === k
                return (
                  <p
                    key={`${i}${k}`}
                    aria-hidden={!on}
                    data-in={on && wordsIn ? "" : undefined}
                    data-marks={on && marks ? "" : undefined}
                    className={cn("ll-words text-pretty", k ? "ll-yours text-fg" : "ll-gen text-muted", !on && "invisible")}
                  >
                    <Words text={k ? x.yours : x.gen} />
                  </p>
                )
              })
            )}
          </div>

          {/* What it said before, small and faint, so both can be read at once. */}
          <div className="ll-stack -mt-1.5 min-h-[4.5em] text-[13.5px] leading-normal text-faint lg:-mt-2 lg:min-h-[3em] lg:text-[14.5px]">
            {qs.map((x, i) => {
              const on = was && i === cur
              return (
                <p
                  key={x.q}
                  aria-hidden={!on}
                  className={cn("flex gap-2.5 transition-[opacity,transform,visibility] duration-250 ease-out-soft", on ? "visible" : "invisible -translate-y-1 opacity-0")}
                >
                  <b className="shrink-0 font-medium text-muted">{t.before}</b>
                  <span className="text-balance [&_s]:text-muted">
                    <Struck text={x.gen} />
                  </span>
                </p>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
