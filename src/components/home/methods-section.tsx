"use client"

import { memo, useEffect, useRef, useState } from "react"
import { ArrowRight, Check, CreditCard, Headset, Laptop, Lock, Mail, User } from "lucide-react"

import { cn } from "@/lib/utils"
import { num, type Lang } from "@/lib/i18n"
import { LlmopsMark, useInView } from "@/components/home/shared"
import { SectionHead } from "@/components/home/section-head"

/*
 * What it can learn: the five training methods of the Fine-tune form
 * (RantAI-LLMOps src/modules/finetune/components/finetune-form.tsx: sft, grpo,
 * tts, decision, vision; each trains a LoRA adapter). Each skill is shown as
 * itself: on the left of the stage what you bring (dimmed), on the right what
 * the model then does with something new.
 * - SFT: prompt → completion; it learns your replies' shape.
 * - GRPO: question + right answer only; rewarded when its own working lands on it.
 * - TTS: (audio, text) pairs; new lines read in that voice (visual only, no audio).
 * - Decision (System One): a choice with a calibrated probability.
 * - Vision: image + text rows; reads fields off a document it has never seen.
 *
 * Every scene renders its finished state (so it reads without JS), then is
 * played imperatively on one pausable clock: time runs only while the stage
 * is on screen, and the hold before the next skill also stops on hover and
 * focus. Reduced motion: waits resolve at once, tweens jump to their end,
 * nothing advances by itself.
 */

/* ---------- a pausable clock ---------- */

const CANCEL = Symbol("cancel")
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)
const linear = (t: number) => t

type Ctx = {
  rm: boolean
  dead: boolean
  wait: (ms: number) => Promise<void>
  /** `hold`: runs on the hold time, which also stops on hover and focus. */
  tween: (ms: number, fn: (p: number) => void, ease?: (t: number) => number, hold?: boolean) => Promise<void>
  stop: () => void
}

class Clock {
  private t = 0
  private h = 0
  private last = 0
  private raf = 0
  private visible = false
  private held = false
  private waits = new Set<{ due: number; r: () => void }>()
  private tweens = new Set<{ t0: number; ms: number; fn: (p: number) => void; ease: (t: number) => number; r: () => void; hold: boolean }>()

  set(visible: boolean, held: boolean) {
    this.visible = visible
    this.held = held
    this.kick()
  }

  dispose() {
    cancelAnimationFrame(this.raf)
    this.raf = 0
    this.visible = false
  }

  private kick() {
    if (!this.visible || this.raf || (!this.waits.size && !this.tweens.size)) return
    this.last = 0
    this.raf = requestAnimationFrame(this.frame)
  }

  private frame = (now: number) => {
    this.raf = 0
    if (!this.visible) return
    const dt = this.last ? Math.min(64, now - this.last) : 0
    this.last = now
    this.t += dt
    if (!this.held) this.h += dt
    for (const w of this.waits)
      if (this.t >= w.due) {
        this.waits.delete(w)
        w.r()
      }
    for (const tw of this.tweens) {
      const p = Math.min(1, ((tw.hold ? this.h : this.t) - tw.t0) / tw.ms)
      tw.fn(tw.ease(p))
      if (p >= 1) {
        this.tweens.delete(tw)
        tw.r()
      }
    }
    if (this.waits.size || this.tweens.size) this.raf = requestAnimationFrame(this.frame)
  }

  run(rm: boolean): Ctx {
    const ctx: Ctx = {
      rm,
      dead: false,
      wait: (ms) => {
        if (rm) return Promise.resolve().then(check)
        return new Promise<void>((r) => {
          this.waits.add({ due: this.t + ms, r })
          this.kick()
        }).then(check)
      },
      tween: (ms, fn, ease = easeOut, hold = false) => {
        if (rm) {
          fn(1)
          return Promise.resolve().then(check)
        }
        return new Promise<void>((r) => {
          this.tweens.add({ t0: hold ? this.h : this.t, ms, fn: (p) => !ctx.dead && fn(p), ease, r, hold })
          this.kick()
        }).then(check)
      },
      stop: () => {
        ctx.dead = true
      },
    }
    const check = () => {
      if (ctx.dead) throw CANCEL
    }
    return ctx
  }
}

/* ---------- copy ---------- */

type Skill = { name: string; short: string; tech: string }

const COPY = {
  en: {
    title: ["Teach it text, images", "or decisions."],
    lede: "Pick a skill and bring examples of it. Training adds a small add‑on to an open model, just for that skill.",
    mobileLede: "Pick a skill, bring examples of it.",
    group: "What to teach",
    illustration: "Illustration with sample data, not real results.",
    skills: [
      { name: "Answer your way", short: "Answer", tech: "SFT" },
      { name: "Reason step by step", short: "Reason", tech: "GRPO · reinforcement" },
      { name: "Train a voice", short: "Voice", tech: "TTS" },
      { name: "Sort each request", short: "Sort", tech: "Decision" },
      { name: "Read images and documents", short: "Read", tech: "Vision" },
    ] as Skill[],
  },
  id: {
    title: ["Ajari teks, gambar,", "atau keputusan."],
    lede: "Pilih keahliannya, lalu siapkan contohnya. Pelatihan menambahkan add‑on kecil ke model open source, khusus untuk keahlian itu.",
    mobileLede: "Pilih keahlian, lalu siapkan contohnya.",
    group: "Yang diajarkan",
    illustration: "Ilustrasi dengan data contoh, bukan hasil nyata.",
    skills: [
      { name: "Menjawab gaya Anda", short: "Jawab", tech: "SFT" },
      { name: "Bernalar bertahap", short: "Nalar", tech: "GRPO · reinforcement" },
      { name: "Melatih suara", short: "Suara", tech: "TTS" },
      { name: "Memilah permintaan", short: "Pilah", tech: "Decision" },
      { name: "Membaca gambar & dokumen", short: "Baca", tech: "Vision" },
    ] as Skill[],
  },
}

/** Sample content, written for each language (no brands, no customers). */
const SAMPLE = {
  en: {
    answer: {
      give: "Your team’s replies",
      past: [
        { q: "Printer not found", fix: "add it again in Settings → Printers.", stuck: "Still stuck? Reply with your desk number." },
        { q: "Can’t join the office Wi‑Fi", fix: "forget the network, then join again.", stuck: "Still stuck? Reply with your laptop tag." },
      ],
      quick: "Quick fix:",
      sign: "— IT Desk",
      does: "A question it has never seen",
      ask: "My VPN keeps dropping on hotel Wi‑Fi.",
      fix: "switch the VPN to TCP. Open VPN → Settings → Protocol → TCP 443.",
      stuck: "Still dropping? Reply with your laptop tag and we call you back.",
      cap: "Your opening, your steps, your sign‑off.",
    },
    reason: {
      give: "A question and its right answer",
      claim: (a: string, min: string) => `Claim of ${a}. Deductible 10%, at least ${min}. How much do we pay?`,
      right: "Right answer",
      rew: "No working given. It is rewarded when its own working lands here.",
      does: "A new claim",
      steps: (a: string, d: string, min: string) => [`10% of ${a} is ${d}`, `${d} is above the ${min} minimum`, `${a} − ${d}`],
      pay: "Pay",
      money: (n: number) => num("en", n),
    },
    voice: {
      give: "Recordings, and what was said",
      clips: ["“Thank you for calling.”", "“Let me check that for you.”", "“Your policy number, please?”"],
      does: "A new line, in that voice",
      who: "Claims line",
      sub: "Trained voice",
      said: "Good news: your claim is approved, and the payment arrives within two working days.",
    },
    sort: {
      give: "Past requests, each with its team",
      past: [
        ["Can’t open the shared drive", "Access"],
        ["Charged twice this month", "Billing"],
        ["Keyboard keys stick", "Hardware"],
      ],
      does: "New requests, sorted with how sure it is",
      lanes: [
        { n: "Access", s: ["New starter needs email access", "Reset my sign‑in phone"] },
        { n: "Billing", s: ["Copy of the March invoice", "Change the card on file"] },
        { n: "Hardware", s: ["Second screen not detected", "Dock won’t charge my laptop"] },
      ],
      tickets: ["Locked out after the password reset", "Charged twice for one licence", "Laptop fan is loud and very hot"],
    },
    vision: {
      give: "Scans, and what to read off them",
      does: "An invoice it has never seen",
      no: "Invoice no.",
      noShort: "No.",
      date: "Date",
      due: "Due",
      total: "Total",
      dateV: "2 Dec 2026",
      dueV: "16 Dec 2026",
      lines: [
        ["Network setup", 4500000],
        ["Switch × 2", 6000000],
        ["Tax 11%", 1155000],
      ] as [string, number][],
    },
  },
  id: {
    answer: {
      give: "Balasan tim Anda",
      past: [
        { q: "Printer tidak terdeteksi", fix: "tambahkan lagi di Settings → Printers.", stuck: "Masih gagal? Balas dengan nomor meja Anda." },
        { q: "Tidak bisa masuk Wi‑Fi kantor", fix: "lupakan jaringannya, lalu sambungkan lagi.", stuck: "Masih gagal? Balas dengan nomor aset laptop Anda." },
      ],
      quick: "Solusi cepat:",
      sign: "— Tim IT",
      does: "Pertanyaan yang belum pernah dilihat",
      ask: "VPN saya sering putus di Wi‑Fi hotel.",
      fix: "ubah VPN ke TCP lewat VPN → Settings → Protocol → TCP 443.",
      stuck: "Masih putus? Balas dengan nomor aset laptop, kami telepon balik.",
      cap: "Pembuka, langkah, dan penutup ala tim Anda.",
    },
    reason: {
      give: "Soal dan jawaban benarnya",
      claim: (a: string, min: string) => `Klaim ${a}. Risiko sendiri 10%, minimal ${min}. Berapa yang kita bayar?`,
      right: "Jawaban benar",
      rew: "Tanpa langkah. Model dapat reward saat hitungannya sendiri sampai di angka ini.",
      does: "Klaim baru",
      steps: (a: string, d: string, min: string) => [`10% dari ${a} = ${d}`, `${d} di atas minimal ${min}`, `${a} − ${d}`],
      pay: "Bayar",
      money: (n: number) => `Rp${num("id", n)}`,
    },
    voice: {
      give: "Rekaman suara dan teksnya",
      clips: ["“Terima kasih sudah menelepon.”", "“Saya cek dulu, ya.”", "“Boleh tahu nomor polis Anda?”"],
      does: "Kalimat baru, dengan suara itu",
      who: "Layanan klaim",
      sub: "Suara hasil pelatihan",
      said: "Kabar baik: klaim Anda disetujui, dan dananya masuk dalam dua hari kerja.",
    },
    sort: {
      give: "Permintaan lama, beserta timnya",
      past: [
        ["Tidak bisa buka shared drive", "Akses"],
        ["Tertagih dua kali bulan ini", "Tagihan"],
        ["Tombol keyboard macet", "Hardware"],
      ],
      does: "Permintaan baru, dipilah dengan tingkat yakinnya",
      lanes: [
        { n: "Akses", s: ["Karyawan baru butuh akses email", "Reset HP untuk login"] },
        { n: "Tagihan", s: ["Minta salinan invoice Maret", "Ganti kartu pembayaran"] },
        { n: "Hardware", s: ["Monitor kedua tidak terdeteksi", "Dock tidak mengisi daya laptop"] },
      ],
      tickets: ["Akun terkunci setelah reset password", "Satu lisensi ditagih dua kali", "Kipas laptop berisik dan panas sekali"],
    },
    vision: {
      give: "Scan, dan data yang dibaca",
      does: "Invoice yang belum pernah dilihat",
      no: "No. invoice",
      noShort: "No.",
      date: "Tanggal",
      due: "Jatuh tempo",
      total: "Total",
      dateV: "2 Des 2026",
      dueV: "16 Des 2026",
      lines: [
        ["Instalasi jaringan", 4500000],
        ["Switch × 2", 6000000],
        ["PPN 11%", 1155000],
      ] as [string, number][],
    },
  },
}

/** Each request's probabilities for the three lanes. */
const PROBS = [
  [0.96, 0.03, 0.01],
  [0.02, 0.95, 0.03],
  [0.04, 0.02, 0.94],
]

/* ---------- small pieces ---------- */

const ICONS: React.ReactNode[] = [
  <>
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z" />
    <path d="M8 9h8" />
    <path d="M8 13h5" />
  </>,
  <>
    <circle cx="6" cy="5" r="2" />
    <circle cx="6" cy="12" r="2" />
    <circle cx="6" cy="19" r="2" />
    <path d="M11 5h9" />
    <path d="M11 12h9" />
    <path d="M11 19h6" />
  </>,
  <>
    <path d="M2 10v3" />
    <path d="M6 6v11" />
    <path d="M10 3v18" />
    <path d="M14 8v7" />
    <path d="M18 5v13" />
    <path d="M22 10v3" />
  </>,
  <>
    <path d="M3 6h7l4 6h7" />
    <path d="M3 18h7l4-6" />
    <path d="m18 9 3 3-3 3" />
  </>,
  <>
    <path d="M3 7V5a2 2 0 0 1 2-2h2" />
    <path d="M17 3h2a2 2 0 0 1 2 2v2" />
    <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
    <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
    <path d="M7 9h10" />
    <path d="M7 13h10" />
    <path d="M7 17h6" />
  </>,
]

/** Splits text into word spans (lit by default) so they can be revealed one by one without reflow. */
function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\s+)/).map((s, i) => (/^\s+$/.test(s) || !s ? s : <span key={i} className="w" data-in="">{s}</span>))}
    </>
  )
}

function Label({ children, tech }: { children: React.ReactNode; tech?: string }) {
  return (
    <p className="text-[12.5px] font-medium text-muted">
      {children}
      {tech && <span className="text-muted/90 lg:hidden"> · {tech}</span>}
    </p>
  )
}

const BUB = "rounded-[14px] bg-white px-[13px] py-2.5 text-[14px] leading-[1.45] text-fg-soft"
const BUB_SM = "rounded-xl bg-white px-[11px] py-[9px] text-[12.5px] leading-[1.45] text-fg-soft"
const GIVE = "ll-give flex min-w-0 flex-col justify-center gap-[7px] lg:gap-2.5"
const DOES = "flex min-w-0 flex-col justify-start gap-3 lg:justify-center lg:gap-2.5"

function Arrow() {
  return (
    <div aria-hidden="true" className="flex items-center justify-center self-center justify-self-center text-faint max-lg:-my-1">
      <ArrowRight className="size-[18px] max-lg:rotate-90 lg:size-5" strokeWidth={2} />
    </div>
  )
}

/** A short speech-like waveform for a recording (deterministic, so server and client agree). */
function MiniWave({ seed }: { seed: number }) {
  return (
    <svg viewBox="0 0 46 18" aria-hidden="true" className="h-[18px] w-[46px] shrink-0 text-accent">
      {Array.from({ length: 12 }, (_, i) => {
        const h = Math.round((4 + Math.abs(Math.sin(i * 1.7 + seed)) * 12) * 10) / 10
        return <rect key={i} x={i * 4} y={9 - h / 2} width="2.2" height={h} rx="1.1" fill="currentColor" opacity=".7" />
      })}
    </svg>
  )
}

const NB = 72
const WAVE = Array.from({ length: NB }, (_, i) => {
  const env = 0.35 + 0.65 * Math.abs(Math.sin((i / NB) * Math.PI * 5.3 + 0.4)) * (0.55 + 0.45 * Math.abs(Math.sin(i * 0.9)))
  return Math.round(14 + env * 86)
})

/* ---------- the five scenes (their finished state) ---------- */

type SceneProps = { lang: Lang; tech: string }

const AnswerScene = memo(function AnswerScene({ lang, tech }: SceneProps) {
  const c = SAMPLE[lang].answer
  return (
    <div data-s="answer" data-hl="3" data-done="" className="ll-scene-in">
      <div className={GIVE}>
        <Label tech={tech}>{c.give}</Label>
        {c.past.map((p, i) => (
          <div key={p.q} className={cn("flex flex-col gap-[5px]", i > 0 && "max-lg:hidden")}>
            <p className="pl-0.5 text-[12.5px] text-muted">{p.q}</p>
            <div className={cn(BUB_SM, "space-y-1")}>
              <p>
                <b className="f font-semibold" data-f="1">
                  {c.quick}
                </b>{" "}
                {p.fix}
              </p>
              <p>
                <span className="f" data-f="2">
                  {p.stuck}
                </span>
              </p>
              <p>
                <span className="f" data-f="3">
                  {c.sign}
                </span>
              </p>
            </div>
          </div>
        ))}
      </div>
      <Arrow />
      <div className={DOES}>
        <Label>{c.does}</Label>
        <div className="flex flex-col gap-3">
          <div className="flex items-start gap-2.5">
            <span className="grid size-[30px] shrink-0 place-items-center rounded-full bg-card-2 text-muted">
              <User aria-hidden="true" className="size-[15px]" />
            </span>
            <p className={cn(BUB, "max-w-[520px] bg-card-2 text-fg")}>{c.ask}</p>
          </div>
          <div className="flex items-start gap-2.5">
            <span className="grid size-[30px] shrink-0 place-items-center rounded-full bg-white">
              <LlmopsMark className="h-[13px] w-auto" />
            </span>
            <div data-type="" className={cn(BUB, "ll-typing max-w-[520px] space-y-1 px-[15px] py-3 text-fg lg:text-[15px]")}>
              <p>
                <b className="f font-semibold" data-f="1">
                  <Words text={c.quick} />
                </b>{" "}
                <Words text={c.fix} />
              </p>
              <p>
                <span className="f" data-f="2">
                  <Words text={c.stuck} />
                </span>
              </p>
              <p>
                <span className="f" data-f="3">
                  <Words text={c.sign} />
                </span>
              </p>
            </div>
          </div>
        </div>
        <p className="ll-cap flex items-center gap-[7px] text-[13px] text-muted">
          <Check aria-hidden="true" className="size-[15px] shrink-0 text-ok" />
          {c.cap}
        </p>
      </div>
    </div>
  )
})

const ReasonScene = memo(function ReasonScene({ lang, tech }: SceneProps) {
  const c = SAMPLE[lang].reason
  const m = c.money
  const steps = c.steps(m(9600000), m(960000), m(500000))
  return (
    <div data-s="reason" className="ll-scene-in">
      <div className={GIVE}>
        <Label tech={tech}>{c.give}</Label>
        <p className={BUB_SM}>{c.claim(m(2000000), m(500000))}</p>
        <p className="flex flex-wrap items-baseline justify-between gap-x-2.5 rounded-xl bg-white px-[11px] py-[9px] text-[12.5px] text-muted">
          <span className="whitespace-nowrap">{c.right}</span> <b className="text-[15px] font-semibold whitespace-nowrap text-fg tabular-nums">{m(1500000)}</b>
        </p>
        <p className="flex gap-1.5 text-[12.5px] text-muted max-lg:hidden">
          <Check aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-ok" />
          {c.rew}
        </p>
      </div>
      <Arrow />
      <div className={DOES}>
        <Label>{c.does}</Label>
        <p className="max-w-[560px] text-[17px] leading-[1.35] font-medium tracking-[-0.015em] text-fg lg:text-[20px]">{c.claim(m(9600000), m(500000))}</p>
        <div className="ll-steps relative mt-1.5">
          <span aria-hidden="true" className="ll-rail">
            <i />
          </span>
          <ol className="flex flex-col gap-3.5 pl-[30px]">
            {steps.map((s) => (
              <li key={s} data-on="">
                {s}
              </li>
            ))}
            <li data-on="" className="ll-final">
              {c.pay} <b>{m(8640000)}</b>
            </li>
          </ol>
        </div>
      </div>
    </div>
  )
})

const VoiceScene = memo(function VoiceScene({ lang, tech }: SceneProps) {
  const c = SAMPLE[lang].voice
  return (
    <div data-s="voice" className="ll-scene-in">
      <div className={GIVE}>
        <Label tech={tech}>{c.give}</Label>
        {c.clips.map((x, i) => (
          <p key={x} className={cn("flex items-center gap-2.5 rounded-xl bg-white px-[11px] py-2 text-[12.5px] text-fg-soft", i > 0 && "max-lg:hidden")}>
            <MiniWave seed={3 + i * 4} />
            {x}
          </p>
        ))}
      </div>
      <Arrow />
      <div className={DOES}>
        <Label>{c.does}</Label>
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#f1ece2] text-[#8a7a5c]">
            <Headset aria-hidden="true" className="size-[17px]" />
          </span>
          <span>
            <b className="block text-[15px] font-semibold">{c.who}</b>
            <small className="block text-[12.5px] text-muted">{c.sub}</small>
          </span>
          <span data-time="" className="ml-auto w-[76px] text-right text-[13px] text-muted tabular-nums">
            0:05 / 0:05
          </span>
        </div>
        <p data-said="" className="ll-said my-1.5 max-w-[600px] text-[19px] leading-[1.35] font-medium tracking-[-0.02em] text-faint lg:text-[24px]">
          <Words text={c.said} />
        </p>
        <div data-wave="" aria-hidden="true" className="ll-wave-bars flex h-14 items-center gap-0.5 lg:h-[72px] lg:gap-[3px]">
          {WAVE.map((h, i) => (
            <i key={i} data-p="" style={{ height: `${h}%` }} />
          ))}
        </div>
      </div>
    </div>
  )
})

const LANE_ICONS = [Lock, CreditCard, Laptop]

const SortScene = memo(function SortScene({ lang, tech }: SceneProps) {
  const c = SAMPLE[lang].sort
  return (
    <div data-s="sort" className="ll-scene-in">
      <div className={GIVE}>
        <Label tech={tech}>{c.give}</Label>
        {c.past.map(([x, team], i) => (
          <p key={x} className={cn("flex items-center justify-between gap-2 rounded-xl bg-white py-2 pr-2 pl-[11px] text-[12.5px] text-fg-soft", i > 0 && "max-lg:hidden")}>
            {x}
            <span className="shrink-0 rounded-full bg-accent-pale px-2 py-[3px] text-[11.5px] font-medium text-accent-ink">{team}</span>
          </p>
        ))}
      </div>
      <Arrow />
      <div className={DOES}>
        <Label>{c.does}</Label>
        <div className="grid gap-2.5 xl:min-h-[92px] xl:grid-cols-[minmax(0,1fr)_250px] xl:items-center xl:gap-[22px]">
          <p data-tk="" className="ll-tk flex items-start gap-2.5 rounded-xl bg-white px-3 py-[9px] text-[14px] leading-[1.35] text-fg lg:px-3.5 lg:py-[11px] lg:text-[15px]">
            <Mail aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted" />
            <span data-tk-t="">{c.tickets[0]}</span>
          </p>
          <div className="flex flex-col gap-[7px]">
            {c.lanes.map((l, i) => (
              <p key={l.n} data-pr="" data-win={i === 0 ? "" : undefined} className="ll-pr grid grid-cols-[76px_minmax(0,1fr)_36px] items-center gap-2.5 text-[13px]">
                <span>{l.n}</span>
                <span className="h-1.5 overflow-hidden rounded-full bg-card-2">
                  <i className="block h-full rounded-full" style={{ width: `${PROBS[0][i] * 100}%` }} />
                </span>
                <b className="text-right font-medium tabular-nums">{num(lang, PROBS[0][i], 2)}</b>
              </p>
            ))}
          </div>
        </div>
        <div data-lanes="" className="mt-2 grid gap-1.5 lg:grid-cols-3 lg:gap-4">
          {c.lanes.map((l, i) => {
            const Icon = LANE_ICONS[i]
            return (
              <div key={l.n} data-hit={i === 0 ? "" : undefined} className="ll-lane max-lg:grid max-lg:grid-cols-[76px_minmax(0,1fr)] max-lg:items-center max-lg:gap-2">
                <h3 className="flex items-center gap-[7px] px-0.5 text-[12.5px] font-semibold lg:pb-2 lg:text-[13.5px]">
                  <Icon aria-hidden="true" className="size-[15px] max-lg:hidden" />
                  {l.n}
                </h3>
                <div className="flex flex-col gap-1.5">
                  {l.s.map((s) => (
                    <p key={s} className="ll-slot">
                      {s}
                    </p>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
})

const VisionScene = memo(function VisionScene({ lang, tech }: SceneProps) {
  const c = SAMPLE[lang].vision
  const total = c.lines.reduce((a, [, v]) => a + v, 0)
  const read: [string, string][] = [
    [c.no, "INV‑2026‑0417"],
    [c.date, c.dateV],
    [c.due, c.dueV],
    [c.total, num(lang, total)],
  ]
  return (
    <div data-s="vision" className="ll-scene-in">
      <div className={GIVE}>
        <Label tech={tech}>{c.give}</Label>
        <div className="flex items-center gap-2.5">
          <svg viewBox="0 0 54 70" aria-hidden="true" className="h-[70px] w-[54px] shrink-0">
            <rect x=".5" y=".5" width="53" height="69" rx="4" fill="#fff" />
            <rect x="7" y="8" width="18" height="4" rx="1" fill="var(--color-navy)" />
            <rect x="7" y="19" width="34" height="2.5" rx="1" fill="var(--color-line)" />
            <rect x="7" y="25" width="28" height="2.5" rx="1" fill="var(--color-line)" />
            <rect x="7" y="31" width="38" height="2.5" rx="1" fill="var(--color-line)" />
            <rect x="7" y="44" width="40" height="1" fill="var(--color-card-2)" />
            <rect x="27" y="52" width="20" height="5" rx="1.5" fill="var(--color-accent)" />
          </svg>
          <dl className="grid grid-cols-[auto_1fr] gap-x-2.5 gap-y-[3px] text-[12.5px]">
            <dt className="whitespace-nowrap text-muted">{c.no}</dt>
            <dd className="font-medium text-fg tabular-nums">INV‑0388</dd>
            <dt className="text-muted">{c.total}</dt>
            <dd className="font-medium text-fg tabular-nums">{num(lang, 3150000)}</dd>
          </dl>
        </div>
      </div>
      <Arrow />
      <div className={DOES}>
        <Label>{c.does}</Label>
        <div data-vis="" className="ll-vis relative grid grid-cols-[150px_minmax(0,1fr)] items-center gap-[18px] lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-9 xl:grid-cols-[236px_minmax(0,1fr)] xl:gap-14">
          <svg data-links="" aria-hidden="true" className="pointer-events-none absolute inset-0 size-full overflow-visible max-lg:hidden" />
          <div aria-hidden="true" className="ll-paper">
            <div className="mb-[7px] flex items-start justify-between lg:mb-3">
              <b className="text-[10px] tracking-[0.06em] text-fg lg:text-[14px]">INVOICE</b>
              <span className="size-3.5 rounded bg-navy lg:size-[22px] lg:rounded-md" />
            </div>
            <p className="ll-row" data-k="0" data-read="">
              <span>{c.noShort}</span>INV‑2026‑0417
            </p>
            <p className="ll-row" data-k="1" data-read="">
              <span>{c.date}</span>
              {c.dateV}
            </p>
            <p className="ll-row" data-k="2" data-read="">
              <span>{c.due}</span>
              {c.dueV}
            </p>
            <hr />
            {c.lines.map(([k, v]) => (
              <p key={k} className="ll-row">
                <span>{k}</span>
                {num(lang, v)}
              </p>
            ))}
            <hr />
            <p className="ll-row ll-tot" data-k="3" data-read="">
              <span>{c.total}</span>
              {num(lang, total)}
            </p>
            <span data-beam="" className="ll-beam" />
          </div>
          <dl data-read-list="" className="ll-read flex flex-col gap-2 lg:gap-2.5">
            {read.map(([k, v]) => (
              <div key={k} data-read="">
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  )
})

const SCENES = [AnswerScene, ReasonScene, VoiceScene, SortScene, VisionScene]

/* ---------- how each scene plays: reset() puts the start state back, run() plays to the finished state ---------- */

type Env = { stage: HTMLElement; fly: HTMLElement; lang: Lang; desktop: () => boolean }
type Play = { reset: (el: HTMLElement, env: Env) => void; run: (ctx: Ctx, el: HTMLElement, env: Env) => Promise<void>; relayout?: (el: HTMLElement, env: Env) => void }

const all = <T extends Element = HTMLElement>(el: Element, sel: string) => [...el.querySelectorAll<T & HTMLElement>(sel)]

/** Reason: where the rail reaches each dot (the last one is centred on the big total). */
function railStops(el: HTMLElement) {
  const lis = all(el, ".ll-steps li")
  const ys = lis.map((l) => l.offsetTop + (l.classList.contains("ll-final") ? l.offsetHeight / 2 : 10) - 10)
  all(el, ".ll-steps")[0]?.style.setProperty("--rh", `${ys[ys.length - 1]}px`)
  return ys
}

/** Vision: a line from a field on the paper to the value read off it (desktop only). */
function linkField(el: HTMLElement, k: number, animate: boolean) {
  const vis = all(el, "[data-vis]")[0]
  const links = all<SVGSVGElement>(el, "[data-links]")[0]
  const field = all(el, ".ll-paper [data-k]")[k]
  const out = all(el, "[data-read-list] > div")[k]
  if (!vis || !links || !field || !out) return
  const v = vis.getBoundingClientRect()
  const a = field.getBoundingClientRect()
  const b = out.getBoundingClientRect()
  const x1 = a.right - v.left + 6
  const y1 = a.top + a.height / 2 - v.top
  const x2 = b.left - v.left - 10
  const y2 = b.top + b.height / 2 - v.top
  const dx = (x2 - x1) / 2
  links.insertAdjacentHTML(
    "beforeend",
    `<path d="M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}"/><circle cx="${x1}" cy="${y1}" r="3"/><circle cx="${x2}" cy="${y2}" r="3"/>`
  )
  if (animate) {
    const p = all<SVGPathElement>(links, "path")
    const last = p[p.length - 1]
    const len = last.getTotalLength()
    last.animate([{ strokeDasharray: `${len}`, strokeDashoffset: len }, { strokeDasharray: `${len}`, strokeDashoffset: 0 }], {
      duration: 380,
      easing: "cubic-bezier(.22,1,.36,1)",
    })
  }
}

const PLAYS: Play[] = [
  // Answer: types the reply at a reading pace, then lights what it took from your replies.
  {
    reset(el) {
      el.removeAttribute("data-hl")
      el.removeAttribute("data-done")
      all(el, "[data-type] .w").forEach((w) => w.removeAttribute("data-in"))
    },
    async run(ctx, el) {
      const words = all(el, "[data-type] .w")
      await ctx.wait(350)
      for (const w of words) {
        w.setAttribute("data-in", "")
        await ctx.wait(55)
      }
      await ctx.wait(300)
      for (const n of ["1", "2", "3"]) {
        el.setAttribute("data-hl", n)
        await ctx.wait(380)
      }
      el.setAttribute("data-done", "")
    },
  },
  // Reason: the rail fills down; each dot lights the moment the fill reaches it.
  {
    reset(el) {
      all(el, ".ll-steps li").forEach((l) => l.removeAttribute("data-on"))
      railStops(el)
      all(el, ".ll-rail i")[0].style.height = "0px"
    },
    async run(ctx, el) {
      const lis = all(el, ".ll-steps li")
      const fill = all(el, ".ll-rail i")[0]
      const ys = railStops(el)
      await ctx.wait(400)
      let from = 0
      for (let i = 0; i < lis.length; i++) {
        const to = Math.max(0, ys[i])
        await ctx.tween(i === 0 ? 1 : 520, (p) => (fill.style.height = `${from + (to - from) * p}px`))
        from = to
        lis[i].setAttribute("data-on", "")
        await ctx.wait(i === lis.length - 2 ? 650 : 480)
      }
    },
    relayout(el) {
      const ys = railStops(el)
      const on = all(el, ".ll-steps li[data-on]").length
      all(el, ".ll-rail i")[0].style.height = on ? `${Math.max(0, ys[on - 1])}px` : "0px"
    },
  },
  // Voice: a playhead crosses the waveform; each word lights as it is spoken.
  {
    reset(el) {
      all(el, "[data-wave] i").forEach((b) => {
        b.removeAttribute("data-p")
        b.style.transform = ""
      })
      all(el, "[data-said] .w").forEach((w) => w.removeAttribute("data-in"))
      all(el, "[data-time]")[0].textContent = "0:00 / 0:05"
    },
    async run(ctx, el) {
      const bars = all(el, "[data-wave] i")
      const words = all(el, "[data-said] .w")
      const time = all(el, "[data-time]")[0]
      await ctx.wait(400)
      const total = 5200
      const chars = words.map((w) => (w.textContent?.length ?? 0) + 1)
      const sum = chars.reduce((a, b) => a + b, 0)
      const starts: number[] = []
      let acc = 0
      chars.forEach((n) => {
        starts.push(acc / sum)
        acc += n
      })
      await ctx.tween(
        total,
        (p) => {
          const at = p * NB
          bars.forEach((b, i) => {
            b.toggleAttribute("data-p", i < at)
            const d = Math.abs(i - at)
            b.style.transform = !ctx.rm && p < 1 && d < 4 ? `scaleY(${1 + 0.28 * (1 - d / 4)})` : ""
          })
          words.forEach((w, i) => w.toggleAttribute("data-in", starts[i] <= p * 1.02))
          time.textContent = `0:0${Math.min(5, Math.floor((p * total) / 1000))} / 0:05`
        },
        linear
      )
    },
  },
  // Sort: each new request gets its probabilities, then flies into the winning lane.
  {
    reset(el, env) {
      const c = SAMPLE[env.lang].sort
      all(el, ".ll-lane").forEach((lane, i) => {
        lane.removeAttribute("data-hit")
        all(lane, ".ll-slot").forEach((s, j) => (s.textContent = c.lanes[i].s[j]))
      })
      all(el, "[data-pr]").forEach((p) => {
        p.removeAttribute("data-win")
        all(p, "i")[0].style.width = "0%"
        all(p, "b")[0].textContent = num(env.lang, 0, 2)
      })
      all(el, "[data-tk]")[0].removeAttribute("data-hide")
      all(el, "[data-tk-t]")[0].textContent = c.tickets[0]
    },
    async run(ctx, el, env) {
      const c = SAMPLE[env.lang].sort
      const lanes = all(el, ".ll-lane")
      const prs = all(el, "[data-pr]")
      const tk = all(el, "[data-tk]")[0]
      const tkT = all(el, "[data-tk-t]")[0]
      const cur = c.lanes.map((l) => [...l.s])
      for (let n = 0; n < c.tickets.length; n++) {
        const P = PROBS[n]
        const win = P.indexOf(Math.max(...P))
        tkT.textContent = c.tickets[n]
        tk.removeAttribute("data-hide")
        prs.forEach((p) => {
          p.removeAttribute("data-win")
          all(p, "i")[0].style.width = "0%"
          all(p, "b")[0].textContent = num(env.lang, 0, 2)
        })
        lanes.forEach((l) => l.removeAttribute("data-hit"))
        await ctx.wait(450)
        await ctx.tween(600, (q) =>
          prs.forEach((p, i) => {
            all(p, "i")[0].style.width = `${P[i] * q * 100}%`
            all(p, "b")[0].textContent = num(env.lang, P[i] * q, 2)
          })
        )
        prs[win].setAttribute("data-win", "")
        lanes[win].setAttribute("data-hit", "")
        // Still state: the first request, sorted, before it moves.
        if (ctx.rm) return
        await ctx.wait(500)
        // The request flies into its lane and lands on top.
        const slots = all(lanes[win], ".ll-slot")
        const sr = env.stage.getBoundingClientRect()
        const a = tk.getBoundingClientRect()
        const b = slots[0].getBoundingClientRect()
        const fly = document.createElement("p")
        fly.className = "ll-slot ll-fly"
        fly.textContent = c.tickets[n]
        Object.assign(fly.style, { left: `${a.left - sr.left}px`, top: `${a.top - sr.top}px`, width: `${b.width}px` })
        env.fly.append(fly)
        tk.setAttribute("data-hide", "")
        const dx = b.left - a.left
        const dy = b.top - a.top
        try {
          await ctx.tween(520, (q) => (fly.style.transform = `translate(${dx * q}px, ${dy * q}px)`))
        } finally {
          fly.remove()
        }
        cur[win] = [c.tickets[n], cur[win][0]]
        slots.forEach((s, j) => (s.textContent = cur[win][j]))
        await ctx.wait(450)
      }
      tk.removeAttribute("data-hide")
    },
  },
  // Vision: a scan line runs down the invoice; each field lights and links to the value read.
  {
    reset(el) {
      all(el, ".ll-paper [data-k], [data-read-list] > div").forEach((r) => r.removeAttribute("data-read"))
      all(el, "[data-links]")[0].innerHTML = ""
      const beam = all(el, "[data-beam]")[0]
      beam.style.opacity = "0"
      beam.style.top = "0px"
    },
    async run(ctx, el, env) {
      const paper = all(el, ".ll-paper")[0]
      const beam = all(el, "[data-beam]")[0]
      const fields = all(el, ".ll-paper [data-k]")
      const outs = all(el, "[data-read-list] > div")
      const H = paper.offsetHeight
      const ys = fields.map((f) => f.offsetTop + f.offsetHeight)
      const done = new Set<number>()
      const light = (k: number) => {
        if (done.has(k)) return
        done.add(k)
        fields[k].setAttribute("data-read", "")
        outs[k].setAttribute("data-read", "")
        if (env.desktop()) linkField(el, k, !ctx.rm)
      }
      await ctx.wait(400)
      beam.style.opacity = "1"
      await ctx.tween(
        3000,
        (p) => {
          const y = p * (H + 36)
          beam.style.top = `${y}px`
          ys.forEach((fy, k) => y >= fy && light(k))
        },
        linear
      )
      fields.forEach((_, k) => light(k))
      beam.style.opacity = "0"
    },
    relayout(el, env) {
      all(el, "[data-links]")[0].innerHTML = ""
      if (!env.desktop()) return
      all(el, ".ll-paper [data-k]").forEach((f, k) => f.hasAttribute("data-read") && linkField(el, k, false))
    },
  },
]

/** How long a finished scene holds before the next skill comes on. */
const HOLD = 3800

export function MethodsSection({ lang }: { lang: Lang }) {
  const t = COPY[lang]
  const [bodyRef, inView] = useInView<HTMLDivElement>(0.2)
  const [held, setHeld] = useState(false)
  // The skill on stage, and a token that starts it over.
  const [run, setRun] = useState({ i: 0, token: 0 })
  const [ready, setReady] = useState(false)

  const stage = useRef<HTMLDivElement>(null)
  const fly = useRef<HTMLDivElement>(null)
  const scenes = useRef<(HTMLDivElement | null)[]>([])
  const bars = useRef<(HTMLElement | null)[]>([])
  const clock = useRef<Clock | null>(null)

  const env = (): Env => ({ stage: stage.current!, fly: fly.current!, lang, desktop: () => window.matchMedia("(min-width: 1024px)").matches })

  useEffect(() => {
    const c = new Clock()
    clock.current = c
    let alive = true
    document.fonts.ready.then(() => alive && setReady(true))
    return () => {
      alive = false
      c.dispose()
    }
  }, [])

  useEffect(() => {
    clock.current?.set(inView, held)
  }, [inView, held])

  // Plays the scene on stage, holds its finished state (the item's bar fills), then moves on.
  useEffect(() => {
    const c = clock.current
    const el = scenes.current[run.i]?.firstElementChild as HTMLElement | null
    if (!ready || !c || !el) return
    const e = env()
    const layer = e.fly
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    bars.current.forEach((b) => b?.style.setProperty("--p", "0"))
    PLAYS[run.i].reset(el, e)
    const ctx = c.run(rm)
    ;(async () => {
      try {
        await PLAYS[run.i].run(ctx, el, e)
        if (ctx.rm) return
        const bar = bars.current[run.i]
        await ctx.tween(HOLD, (p) => bar?.style.setProperty("--p", String(p)), linear, true)
        setRun((r) => ({ i: (r.i + 1) % SCENES.length, token: r.token + 1 }))
      } catch (err) {
        if (err !== CANCEL) throw err
      }
    })()
    return () => {
      ctx.stop()
      layer.replaceChildren()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `env` reads refs and `lang`, which never changes on a page
  }, [run, ready])

  // A resize redraws what was measured (the reasoning rail, the invoice links).
  useEffect(() => {
    const s = stage.current
    if (!s) return
    let w = s.offsetWidth
    const ro = new ResizeObserver(() => {
      if (s.offsetWidth === w) return
      w = s.offsetWidth
      const el = scenes.current[run.i]?.firstElementChild as HTMLElement | null
      if (el) PLAYS[run.i].relayout?.(el, env())
    })
    ro.observe(s)
    return () => ro.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- as above
  }, [run.i])

  return (
    <section aria-labelledby="methods-title" id="methods" className="mx-auto max-w-[1280px] px-5 pt-24 lg:px-8 lg:pt-32">
      <SectionHead
        id="methods-title"
        title={
          <>
            {t.title[0]}
            <br className="max-sm:hidden" /> {t.title[1]}
          </>
        }
        lede={t.lede}
        mobileLede={t.mobileLede}
      />

      <div
        ref={bodyRef}
        onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setHeld(false)}
        onFocus={() => setHeld(true)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHeld(false)}
        className="mt-6 grid gap-2.5 lg:mt-[clamp(24px,4dvh,44px)] lg:grid-cols-[260px_minmax(0,1fr)] lg:items-center lg:gap-6 xl:grid-cols-[284px_minmax(0,1fr)] xl:gap-7"
      >
        <div role="group" aria-label={t.group} className="flex gap-1 lg:flex-col lg:gap-0.5">
          {t.skills.map((s, i) => (
            <button
              key={s.short}
              type="button"
              aria-current={run.i === i ? "true" : undefined}
              onClick={() => setRun((r) => ({ i, token: r.token + 1 }))}
              className="group relative grid min-w-0 flex-1 justify-items-center gap-[5px] rounded-xl px-0.5 pt-2.5 pb-[9px] text-muted transition-[background-color,color,transform] duration-200 ease-out-soft hover:bg-fg/[0.04] hover:text-fg-soft active:scale-[0.98] aria-[current]:bg-accent-pale aria-[current]:text-accent-ink motion-reduce:transition-none lg:flex-none lg:grid-cols-[20px_minmax(0,1fr)] lg:items-center lg:justify-items-start lg:gap-x-3 lg:gap-y-0.5 lg:py-[11px] lg:pr-3.5 lg:pl-4 lg:text-left lg:aria-[current]:bg-transparent lg:aria-[current]:text-fg lg:aria-[current]:hover:bg-fg/[0.04]"
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="size-5 fill-none stroke-current stroke-2 transition-colors duration-200 ease-out-soft [stroke-linecap:round] [stroke-linejoin:round] lg:row-span-2 lg:size-[18px] lg:group-aria-[current]:text-accent"
              >
                {ICONS[i]}
              </svg>
              <b className="text-[14px] leading-[1.3] font-semibold tracking-[-0.01em] whitespace-nowrap max-lg:hidden xl:text-[15px]">{s.name}</b>
              <small className="col-start-2 text-[12.5px] text-muted/90 max-lg:hidden">{s.tech}</small>
              <span className="text-[12.5px] font-medium whitespace-nowrap lg:hidden">{s.short}</span>
              <span
                aria-hidden="true"
                className="absolute overflow-hidden rounded-sm opacity-0 transition-opacity duration-200 ease-out-soft group-aria-[current]:opacity-100 max-lg:inset-x-3 max-lg:bottom-[3px] max-lg:h-0.5 lg:top-3 lg:bottom-3 lg:left-0 lg:w-0.5 lg:bg-card-2"
              >
                <i
                  ref={(el) => void (bars.current[i] = el)}
                  className="absolute inset-0 origin-left bg-accent [transform:scaleX(var(--p,0))] lg:origin-top lg:[transform:scaleY(var(--p,0))]"
                />
              </span>
            </button>
          ))}
        </div>

        <div ref={stage} className="relative grid min-h-[492px] overflow-hidden rounded-panel bg-card lg:block lg:h-[clamp(380px,calc(100dvh-360px),450px)] lg:min-h-0">
          {SCENES.map((Scene, i) => (
            <div key={i} ref={(el) => void (scenes.current[i] = el)} data-on={run.i === i ? "" : undefined} className="ll-scene">
              <Scene lang={lang} tech={t.skills[i].tech} />
            </div>
          ))}
          <div ref={fly} aria-hidden="true" className="pointer-events-none absolute inset-0" />
        </div>
      </div>
      <p className="mt-3 text-[12.5px] text-muted">{t.illustration}</p>
    </section>
  )
}
