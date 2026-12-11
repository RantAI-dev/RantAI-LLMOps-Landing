"use client"

import { useId, useState } from "react"
import { Boxes, FileAudio, Layers, Moon, Sun } from "lucide-react"

import { cn } from "@/lib/utils"
import { DEMO_URL } from "@/lib/site"
import { SCREENS, type Screen } from "@/lib/screens"
import type { Lang } from "@/lib/i18n"
import { PillLink } from "@/components/home/shared"
import { ScreenWindow } from "@/components/home/screen-window"
import { SectionHead } from "@/components/home/section-head"

/*
 * The product tour: the real console, filled with sample data, one tab per
 * stage of the work. Every screenshot comes from the public demo build. The
 * bullets restate what the screens show (README, feature-status.ts).
 */

type View = { label: string; shot: Screen; dark?: Screen; window: string; alt: string }
type Tab = { id: string; label: string; title: string; points: string[]; views: View[] }

const TABS: Record<Lang, Tab[]> = {
  en: [
    {
      id: "finetune",
      label: "Fine-tune",
      title: "One form for every method",
      points: [
        "Instruction tuning (SFT), reasoning (GRPO), vision, decision models, speech recognition and voice, all from the same form.",
        "Watch loss and GPU live. Every run keeps its settings.",
        "Sweeps and side-by-side run comparison are built in.",
      ],
      views: [
        {
          label: "Live training",
          shot: SCREENS.finetuneLive,
          dark: SCREENS.finetuneLiveDark,
          window: "Fine-tune · training jobs",
          alt: "The Fine-tune page with a running job: a loss and evaluation curve, live GPU utilisation and memory, and the training log.",
        },
        {
          label: "Methods",
          shot: SCREENS.finetuneMethods,
          window: "Fine-tune · new run",
          alt: "The new fine-tune form with six training methods to choose from: SFT, GRPO, TTS, Decision, Vision and Speech recognition.",
        },
      ],
    },
    {
      id: "evaluate",
      label: "Evaluate",
      title: "Know a gain is real",
      points: [
        "Standard benchmarks, grounding and classification checks on your own test sets.",
        "Base vs fine-tune with 95% confidence intervals, so you know a gain is real.",
        "Side-by-side answers for a human read.",
      ],
      views: [
        {
          label: "Speech recognition",
          shot: SCREENS.evalsAsr,
          window: "Evaluate · speech recognition",
          alt: "The Evaluate page, speech recognition tab: a run history table with word and character error rates for the base and the fine-tuned model on the same 300 test clips.",
        },
        {
          label: "Benchmarks",
          shot: SCREENS.evalsBenchmarks,
          window: "Evaluate · benchmarks",
          alt: "The Evaluate page, benchmarks tab: a form to run a standard benchmark on any model, and the run history below it.",
        },
      ],
    },
    {
      id: "playground",
      label: "Playground",
      title: "Try it before anyone else does",
      points: [
        "Chat with any served model or adapter.",
        "Transcribe audio and speak text with your speech models.",
        "Saved prompts, with versions and aliases.",
      ],
      views: [
        {
          label: "Speech",
          shot: SCREENS.playgroundSpeech,
          window: "Playground · speech",
          alt: "The Playground speech tab: a transcription of a short Indonesian clip by the fine-tuned speech model, with the clip length, processing time and real-time factor.",
        },
      ],
    },
    {
      id: "deploy",
      label: "Deploy",
      title: "From a fine-tune to an endpoint",
      points: [
        "vLLM and Ollama on GPU, Peregrine on CPU.",
        "Many LoRA adapters on one base model. Clients pick one with the model field.",
        "A capacity panel shows what still fits before you deploy.",
      ],
      views: [
        {
          label: "Adapters",
          shot: SCREENS.deployAdapters,
          window: "Deploy · adapters",
          alt: "The Deploy page, adapters tab: three LoRA adapters attached to one base model, each reachable by its own model name.",
        },
        {
          label: "Engines and capacity",
          shot: SCREENS.deployEngines,
          window: "Deploy · engines",
          alt: "The Deploy page, engines tab: a host capacity panel with memory, CPU and disk, and the vLLM and Ollama engines running.",
        },
      ],
    },
    {
      id: "monitor",
      label: "Monitor",
      title: "See every request and job",
      points: [
        "Every request: model, engine, tokens and latency.",
        "Every job: status, logs and outputs.",
        "One dashboard for models, jobs and usage.",
      ],
      views: [
        {
          label: "Requests",
          shot: SCREENS.monitoring,
          window: "Monitoring · requests",
          alt: "The Monitoring page: request count, error rate, average latency and tokens per second, with a table of every request.",
        },
        {
          label: "Dashboard",
          shot: SCREENS.dashboard,
          dark: SCREENS.dashboardDark,
          window: "Dashboard",
          alt: "The dashboard: counts of models, fine-tunes, datasets and jobs, recent jobs, and chat usage.",
        },
      ],
    },
  ],
  id: [
    {
      id: "finetune",
      label: "Fine-tune",
      title: "Satu form untuk semua metode",
      points: [
        "Instruction tuning (SFT), reasoning (GRPO), vision, model keputusan, speech recognition, dan suara, semuanya dari satu form.",
        "Pantau loss dan GPU secara langsung. Setiap run menyimpan pengaturannya.",
        "Sweep dan perbandingan run berdampingan sudah tersedia.",
      ],
      views: [
        {
          label: "Training langsung",
          shot: SCREENS.finetuneLive,
          dark: SCREENS.finetuneLiveDark,
          window: "Fine-tune · job training",
          alt: "Halaman Fine-tune dengan job yang sedang berjalan: kurva loss dan evaluasi, pemakaian GPU dan memori secara langsung, dan log training.",
        },
        {
          label: "Metode",
          shot: SCREENS.finetuneMethods,
          window: "Fine-tune · run baru",
          alt: "Form fine-tune baru dengan enam metode training: SFT, GRPO, TTS, Decision, Vision, dan Speech recognition.",
        },
      ],
    },
    {
      id: "evaluate",
      label: "Evaluate",
      title: "Pastikan peningkatannya nyata",
      points: [
        "Benchmark standar, cek grounding dan klasifikasi pada test set Anda sendiri.",
        "Base vs fine-tune dengan interval kepercayaan 95%, jadi Anda tahu peningkatannya nyata.",
        "Jawaban berdampingan untuk dibaca langsung oleh manusia.",
      ],
      views: [
        {
          label: "Speech recognition",
          shot: SCREENS.evalsAsr,
          window: "Evaluate · speech recognition",
          alt: "Halaman Evaluate, tab speech recognition: tabel riwayat run dengan word error rate dan character error rate untuk model dasar dan hasil fine-tune pada 300 klip uji yang sama.",
        },
        {
          label: "Benchmark",
          shot: SCREENS.evalsBenchmarks,
          window: "Evaluate · benchmark",
          alt: "Halaman Evaluate, tab benchmark: form untuk menjalankan benchmark standar pada model apa pun, dan riwayat run di bawahnya.",
        },
      ],
    },
    {
      id: "playground",
      label: "Playground",
      title: "Coba dulu sebelum orang lain",
      points: [
        "Chat dengan model atau adapter yang sedang dilayani.",
        "Transkripsi audio dan ucapkan teks dengan model suara Anda.",
        "Prompt tersimpan, lengkap dengan versi dan alias.",
      ],
      views: [
        {
          label: "Suara",
          shot: SCREENS.playgroundSpeech,
          window: "Playground · suara",
          alt: "Tab suara di Playground: transkripsi klip singkat berbahasa Indonesia oleh model suara hasil fine-tune, beserta durasi klip, waktu proses, dan real-time factor.",
        },
      ],
    },
    {
      id: "deploy",
      label: "Deploy",
      title: "Dari fine-tune ke endpoint",
      points: [
        "vLLM dan Ollama di GPU, Peregrine di CPU.",
        "Banyak adapter LoRA di satu model dasar. Klien memilih lewat field model.",
        "Panel kapasitas menunjukkan apa yang masih muat sebelum Anda deploy.",
      ],
      views: [
        {
          label: "Adapter",
          shot: SCREENS.deployAdapters,
          window: "Deploy · adapter",
          alt: "Halaman Deploy, tab adapter: tiga adapter LoRA terpasang di satu model dasar, masing-masing dipanggil dengan nama modelnya sendiri.",
        },
        {
          label: "Engine dan kapasitas",
          shot: SCREENS.deployEngines,
          window: "Deploy · engine",
          alt: "Halaman Deploy, tab engine: panel kapasitas host (memori, CPU, disk), serta engine vLLM dan Ollama yang berjalan.",
        },
      ],
    },
    {
      id: "monitor",
      label: "Monitor",
      title: "Lihat setiap request dan job",
      points: [
        "Setiap request: model, engine, token, dan latensi.",
        "Setiap job: status, log, dan hasilnya.",
        "Satu dashboard untuk model, job, dan pemakaian.",
      ],
      views: [
        {
          label: "Request",
          shot: SCREENS.monitoring,
          window: "Monitoring · request",
          alt: "Halaman Monitoring: jumlah request, tingkat error, rata-rata latensi, dan token per detik, dengan tabel semua request.",
        },
        {
          label: "Dashboard",
          shot: SCREENS.dashboard,
          dark: SCREENS.dashboardDark,
          window: "Dashboard",
          alt: "Dashboard: jumlah model, hasil fine-tune, dataset, dan job, job terbaru, serta pemakaian chat.",
        },
      ],
    },
  ],
}

const COPY = {
  en: {
    title: ["The whole workflow,", "in one console."],
    lede: "Every screen below is the real product, filled with sample data. Click one to see it full size.",
    mobileLede: "Every screen is the real product, with sample data. Tap one for full size.",
    tabs: "Stages of the work",
    views: "Screen",
    theme: "Theme",
    light: "Light",
    dark: "Dark",
    open: "Open the screenshot at full size",
    demo: "Try the demo",
    demoNote: "Sample data. The password is filled in for you.",
    inside: [
      { icon: "boxes", title: "Text, vision and speech", text: "Fine-tune chat models, vision-language models, Whisper speech recognition and voices from the same console." },
      { icon: "layers", title: "Bring your own engine", text: "Serve on vLLM or Ollama, or export to GGUF and run on CPU with Peregrine. Same gateway, same API." },
      { icon: "file", title: "Dataset to endpoint, one place", text: "Import, fine-tune, evaluate, export and serve, without moving files between tools." },
    ],
  },
  id: {
    title: ["Seluruh alur kerja,", "dalam satu konsol."],
    lede: "Setiap layar di bawah ini adalah produk aslinya, berisi data contoh. Klik untuk melihatnya dalam ukuran penuh.",
    mobileLede: "Setiap layar adalah produk aslinya, dengan data contoh. Ketuk untuk ukuran penuh.",
    tabs: "Tahap pekerjaan",
    views: "Layar",
    theme: "Tema",
    light: "Terang",
    dark: "Gelap",
    open: "Buka tangkapan layar dalam ukuran penuh",
    demo: "Coba demo",
    demoNote: "Data contoh. Password sudah terisi untuk Anda.",
    inside: [
      { icon: "boxes", title: "Teks, vision, dan suara", text: "Fine-tune model chat, model vision-language, speech recognition Whisper, dan suara dari satu konsol yang sama." },
      { icon: "layers", title: "Pakai engine Anda sendiri", text: "Layani dengan vLLM atau Ollama, atau ekspor ke GGUF dan jalankan di CPU dengan Peregrine. Gateway dan API sama." },
      { icon: "file", title: "Dari dataset ke endpoint, satu tempat", text: "Impor, fine-tune, evaluasi, ekspor, dan layani, tanpa memindahkan file antar tool." },
    ],
  },
}

const ICON = { boxes: Boxes, layers: Layers, file: FileAudio } as const

export function ProductTour({ lang }: { lang: Lang }) {
  const t = COPY[lang]
  const tabs = TABS[lang]
  const uid = useId()
  const [tab, setTab] = useState(0)
  const [view, setView] = useState(0)
  const [dark, setDark] = useState(false)

  const cur = tabs[tab]
  const v = cur.views[Math.min(view, cur.views.length - 1)]
  const shot = dark && v.dark ? v.dark : v.shot

  const pickTab = (i: number) => {
    setTab(i)
    setView(0)
  }
  const onKey = (e: React.KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0
    if (!d) return
    e.preventDefault()
    const next = (tab + d + tabs.length) % tabs.length
    pickTab(next)
    document.getElementById(`${uid}-tab-${next}`)?.focus()
  }

  return (
    <section aria-labelledby="product-title" id="product" className="mx-auto max-w-[1280px] px-5 pt-24 lg:px-8 lg:pt-32">
      <SectionHead
        id="product-title"
        title={
          <>
            {t.title[0]}
            <br />
            {t.title[1]}
          </>
        }
        lede={t.lede}
        mobileLede={t.mobileLede}
      />

      <div role="tablist" aria-label={t.tabs} onKeyDown={onKey} className="mt-10 flex flex-wrap gap-1.5">
        {tabs.map((x, i) => (
          <button
            key={x.id}
            id={`${uid}-tab-${i}`}
            type="button"
            role="tab"
            aria-selected={i === tab}
            aria-controls={`${uid}-panel`}
            tabIndex={i === tab ? 0 : -1}
            onClick={() => pickTab(i)}
            className={cn(
              "h-10 rounded-full px-4 text-[14.5px] font-medium whitespace-nowrap transition-[background-color,color,transform] duration-200 ease-out-soft active:scale-[0.96]",
              i === tab ? "bg-navy text-white" : "bg-fg/5 text-fg-soft hover:bg-fg/9"
            )}
          >
            {x.label}
          </button>
        ))}
      </div>

      <div
        id={`${uid}-panel`}
        role="tabpanel"
        aria-labelledby={`${uid}-tab-${tab}`}
        className="mt-3 rounded-panel bg-card p-4 sm:p-6 lg:p-8"
      >
        <div className="grid gap-4 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)] lg:gap-10">
          <h3 className="text-[1.5rem] leading-[1.1] font-semibold tracking-[-0.035em] text-balance lg:text-[1.75rem]">{cur.title}</h3>
          <ul className="grid gap-3 lg:grid-cols-3 lg:gap-6">
            {cur.points.map((p) => (
              <li key={p} className="flex gap-3 text-[15px] leading-normal text-fg-soft">
                <span aria-hidden="true" className="mt-[0.55em] size-1.5 shrink-0 rounded-full bg-accent" />
                {p}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 min-w-0">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {cur.views.length > 1 && (
              <div role="group" aria-label={t.views} className="inline-flex gap-0.5 rounded-full bg-white p-[3px]">
                {cur.views.map((x, i) => (
                  <button
                    key={x.label}
                    type="button"
                    aria-pressed={i === view}
                    onClick={() => setView(i)}
                    className={cn(
                      "h-8 rounded-full px-3.5 text-[13px] whitespace-nowrap transition-colors duration-200",
                      i === view ? "bg-accent-pale font-medium text-accent-ink" : "text-muted hover:text-fg"
                    )}
                  >
                    {x.label}
                  </button>
                ))}
              </div>
            )}
            <div className="ml-auto flex items-center gap-3">
              {v.dark && (
                <div role="group" aria-label={t.theme} className="inline-flex gap-0.5 rounded-full bg-white p-[3px]">
                  {(
                    [
                      [false, t.light, Sun],
                      [true, t.dark, Moon],
                    ] as const
                  ).map(([k, name, Icon]) => (
                    <button
                      key={name}
                      type="button"
                      aria-pressed={dark === k}
                      onClick={() => setDark(k)}
                      className={cn(
                        "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] whitespace-nowrap transition-colors duration-200",
                        dark === k ? "bg-accent-pale font-medium text-accent-ink" : "text-muted hover:text-fg"
                      )}
                    >
                      <Icon aria-hidden="true" className="size-3.5" />
                      {name}
                    </button>
                  ))}
                </div>
              )}
              <PillLink href={DEMO_URL} icon="external" external className="h-9 px-4 text-[14px]">
                {t.demo}
              </PillLink>
            </div>
          </div>
          <ScreenWindow key={shot.src} shot={shot} alt={v.alt} label={v.window} open={t.open} sizes="(min-width: 1280px) 1200px, 100vw" className="ll-in" />
          <p className="mt-3 text-[13px] text-muted">{t.demoNote}</p>
        </div>
      </div>

      <ul className="mt-3 grid gap-3 md:grid-cols-3">
        {t.inside.map((c) => {
          const Icon = ICON[c.icon as keyof typeof ICON]
          return (
            <li key={c.title} className="rounded-panel bg-card p-6">
              <span aria-hidden="true" className="grid size-10 place-items-center rounded-full bg-accent-pale text-accent-ink">
                <Icon className="size-5" strokeWidth={1.75} />
              </span>
              <h3 className="mt-4 text-[17px] font-semibold tracking-[-0.02em]">{c.title}</h3>
              <p className="mt-1.5 text-[15px] leading-normal text-muted">{c.text}</p>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
