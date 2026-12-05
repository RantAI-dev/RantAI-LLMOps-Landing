"use client"

import { useState } from "react"

import { cn } from "@/lib/utils"
import { num, type Lang } from "@/lib/i18n"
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

function Prob({ label, p, shown, lang }: { label: string; p: number; shown: boolean; lang: Lang }) {
  return (
    <p className="grid grid-cols-[64px_minmax(0,1fr)_40px] items-center gap-2.5 text-[13px]">
      <span className="text-[13px] font-medium">{label}</span>
      <span className="block h-2 overflow-hidden rounded-full bg-card-2">
        <span className="block h-full rounded-full bg-accent transition-[width] duration-700 ease-out-soft" style={{ width: shown ? `${p}%` : 0 }} />
      </span>
      <span className="text-right tabular-nums">{num(lang, p / 100, 2)}</span>
    </p>
  )
}

type Method = { tag: string; title: Record<Lang, string>; row: (shown: boolean, lang: Lang) => React.ReactNode; after: (shown: boolean, lang: Lang) => React.ReactNode }

const tr = (lang: Lang, en: string, id: string) => (lang === "id" ? id : en)

const METHODS: Method[] = [
  {
    tag: "SFT",
    title: { en: "Answer your way", id: "Menjawab gaya Anda" },
    row: (_, l) => (
      <>
        <Bubble who="user">{tr(l, "Can I change my delivery address?", "Bisa ganti alamat pengiriman?")}</Bubble>
        <Bubble who="model">{tr(l, "Yes, until the order ships. Open the order, then Edit address.", "Bisa, selama pesanan belum dikirim. Buka pesanan, lalu Ubah alamat.")}</Bubble>
        <Note>
          <Key>{tr(l, "question", "pertanyaan")}</Key>
          <Key trained>{tr(l, "the answer it learns", "jawaban yang dipelajari")}</Key>
        </Note>
      </>
    ),
    after: (_, l) => (
      <>
        <Bubble who="user">{tr(l, "Can I cancel after it ships?", "Bisa batal setelah dikirim?")}</Bubble>
        <Bubble who="model">{tr(l, "Not after it ships, but you can return it within 30 days of delivery.", "Tidak bisa setelah dikirim, tapi Anda bisa retur dalam 30 hari sejak diterima.")}</Bubble>
        <Note>{tr(l, "New questions, answered in your words and format", "Pertanyaan baru, dijawab dengan kata dan format Anda")}</Note>
      </>
    ),
  },
  {
    tag: "GRPO · RL",
    title: { en: "Reason step by step", id: "Bernalar bertahap" },
    row: (_, l) => (
      <>
        <Bubble who="user">{tr(l, "A box holds 12 cups. How many boxes for 150 cups?", "Satu kotak muat 12 gelas. Butuh berapa kotak untuk 150 gelas?")}</Bubble>
        <p className="rounded-xl bg-white px-3 py-2 text-[14px] shadow-[inset_0_0_0_1.5px_var(--color-card-2)]">
          {tr(l, "answer", "jawaban")}: <b className="font-semibold">13</b>
        </p>
        <Note>{tr(l, "Only the final answer is given", "Hanya jawaban akhir yang diberikan")}</Note>
      </>
    ),
    after: (_, l) => (
      <>
        <Bubble who="model" className="font-mono text-[12.5px]">
          &lt;reasoning&gt;{tr(l, "150 ÷ 12 = 12.5, round up", "150 ÷ 12 = 12,5, bulatkan ke atas")}&lt;/reasoning&gt;
          <br />
          &lt;answer&gt;13&lt;/answer&gt;
        </Bubble>
        <Note>{tr(l, "Shows its working, rewarded when it is right", "Menunjukkan caranya, diberi nilai saat benar")}</Note>
      </>
    ),
  },
  {
    tag: "TTS",
    title: { en: "Speak in your voice", id: "Bicara dengan suara Anda" },
    row: (_, l) => (
      <>
        <Bubble who="user" className="self-start">
          {tr(l, "“Your order is on its way.”", "“Pesanan Anda sedang dikirim.”")}
        </Bubble>
        <Wave seed={1.7} faint />
        <Note>{tr(l, "A line of text with a recording of it", "Satu kalimat beserta rekamannya")}</Note>
      </>
    ),
    after: (_, l) => (
      <>
        <Bubble who="user" className="self-start">
          {tr(l, "“Thanks for waiting.”", "“Terima kasih sudah menunggu.”")}
        </Bubble>
        <Wave seed={1.3} />
        <Note>{tr(l, "New lines, read in the trained voice", "Kalimat baru, dibacakan dengan suara itu")}</Note>
      </>
    ),
  },
  {
    tag: "Decision",
    title: { en: "Sort each request", id: "Memilah permintaan" },
    row: (_, l) => (
      <>
        <Bubble who="user" className="self-start">
          {tr(l, "“Order shipped yesterday, customer wants to cancel.”", "“Pesanan dikirim kemarin, pelanggan ingin batal.”")}
        </Bubble>
        <Note>
          label <span className="rounded-full bg-navy px-2 py-0.5 text-[12px] text-white">{tr(l, "return", "retur")}</span>
        </Note>
      </>
    ),
    after: (shown, l) => (
      <>
        <Prob label={tr(l, "return", "retur")} p={91} shown={shown} lang={l} />
        <Prob label="refund" p={6} shown={shown} lang={l} />
        <Prob label={tr(l, "reply", "balas")} p={3} shown={shown} lang={l} />
        <Note>{tr(l, "One label, with how sure it is", "Satu label, beserta tingkat keyakinannya")}</Note>
      </>
    ),
  },
  {
    tag: "Vision",
    title: { en: "Read images and documents", id: "Membaca gambar dan dokumen" },
    row: (_, l) => (
      <>
        <div className="flex items-center gap-3">
          <Doc total="245,000" />
          <div className="grid flex-1 gap-2">
            <Bubble who="user" className="self-stretch">
              {tr(l, "What is the total?", "Berapa totalnya?")}
            </Bubble>
            <Bubble who="model">{num(l, 245000)}</Bubble>
          </div>
        </div>
        <Note>
          <Key>{tr(l, "image", "gambar")}</Key>
          <Key trained>{tr(l, "the answer it learns", "jawaban yang dipelajari")}</Key>
        </Note>
      </>
    ),
    after: (_, l) => (
      <>
        <div className="flex items-center gap-3">
          <Doc total="1,180,500" />
          <div className="grid flex-1 gap-2">
            <Bubble who="user" className="self-stretch">
              {tr(l, "What is the total?", "Berapa totalnya?")}
            </Bubble>
            <Bubble who="model">{num(l, 1180500)}</Bubble>
          </div>
        </div>
        <Note>{tr(l, "Reads documents it has never seen", "Membaca dokumen yang belum pernah dilihat")}</Note>
      </>
    ),
  },
]

const COPY = {
  en: {
    title: ["Teach it text, images", "or decisions."],
    lede: "Choose what it should learn and bring examples like these. Training gives your model a small add‑on for that skill.",
    mobileLede: "Choose a skill, bring examples like these.",
    group: "What to teach",
    one: "One example you give",
    after: "After training",
    train: "Training",
  },
  id: {
    title: ["Ajari teks, gambar,", "atau keputusan."],
    lede: "Pilih apa yang perlu dipelajari, lalu siapkan contoh seperti ini. Hasilnya add‑on kecil untuk model Anda.",
    mobileLede: "Pilih keahliannya, siapkan contoh seperti ini.",
    group: "Yang diajarkan",
    one: "Satu contoh dari Anda",
    after: "Setelah dilatih",
    train: "Pelatihan",
  },
}

export function MethodsSection({ lang }: { lang: Lang }) {
  const t = COPY[lang]
  const [active, setActive] = useState(0)
  const [ref, inView] = useInView<HTMLDivElement>(0.3, true)
  const m = METHODS[active]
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
      <div role="group" aria-label={t.group} className="mt-10 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {METHODS.map((x, i) => (
          <button
            key={x.tag}
            type="button"
            aria-pressed={i === active}
            onClick={() => setActive(i)}
            className={cn(
              "flex flex-col items-start gap-1.5 rounded-card px-4 py-3.5 text-left transition-[background-color,box-shadow,color] duration-200 ease-out-soft last:max-sm:col-span-2",
              i === active ? "bg-accent-pale text-accent-ink shadow-[inset_0_0_0_1.5px_var(--color-accent)]" : "bg-card hover:bg-card-2"
            )}
          >
            <span className="block text-[15px] leading-snug font-semibold">{x.title[lang]}</span>
            <span className={cn("rounded-full px-2 py-0.5 text-[11.5px] font-medium", i === active ? "bg-white/70 text-accent-ink" : "bg-card-2 text-muted")}>{x.tag}</span>
          </button>
        ))}
      </div>

      <div ref={ref} className="mt-3 grid items-center gap-3 rounded-panel bg-card p-4 sm:p-6 lg:min-h-[340px] lg:grid-cols-[minmax(0,1fr)_120px_minmax(0,1fr)] lg:p-10">
        <div key={`a${active}`} className="ll-in flex min-h-[200px] flex-col justify-center gap-2.5 rounded-card bg-white p-[18px]">
          <p className="text-[12px] font-medium text-muted">{t.one}</p>
          {m.row(inView, lang)}
        </div>
        <div aria-hidden="true" className="flex items-center justify-center gap-2 text-center text-[12px] text-muted lg:flex-col">
          <span className="ll-flow h-5 w-0.5 lg:h-0.5 lg:w-full" />
          <span className="rounded-[10px] bg-navy px-2.5 py-2 text-[12px] font-medium whitespace-nowrap text-white">{t.train}</span>
          <span className="ll-flow h-5 w-0.5 lg:h-0.5 lg:w-full" />
          <span className="whitespace-nowrap max-lg:hidden">LoRA · {m.tag}</span>
        </div>
        <div key={`b${active}`} className="ll-in flex min-h-[200px] flex-col justify-center gap-2.5 rounded-card bg-white p-[18px]">
          <p className="text-[12px] font-medium text-muted">{t.after}</p>
          {m.after(inView, lang)}
        </div>
      </div>
    </section>
  )
}
