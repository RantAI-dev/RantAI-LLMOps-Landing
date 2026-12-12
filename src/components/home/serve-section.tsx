"use client"

import { useState } from "react"

import { cn } from "@/lib/utils"
import type { Lang } from "@/lib/i18n"
import { DEMO_URL } from "@/lib/site"
import { SCREENS } from "@/lib/screens"
import { CODE, PillLink } from "@/components/home/shared"
import { ScreenWindow } from "@/components/home/screen-window"
import { SectionHead } from "@/components/home/section-head"

const BASE_MODEL = "Qwen3-4B-Instruct"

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

const COPY = {
  en: {
    title: "Serve your models through one API.",
    lede: "Fine-tuned LoRA adapters can share one base model on a GPU with vLLM and be loaded or unloaded without a restart. Your apps pick one by model name.",
    mobileLede: "LoRA adapters share one base model on a GPU and load or unload without a restart. Your apps pick one by model name.",
    example: "Example",
    panel: "Your trained models · switch on or off live",
    base: "Shared base model",
    use: {
      "support-faq": "Customer support answers",
      "contracts-summary": "Contract summaries",
      "invoice-reader": "Invoice reading",
    } as Record<string, string>,
    on: "on",
    off: "off",
    pick: "Model to call",
    modes: { label: "Endpoint", chat: "Chat", audio: "Transcribe" },
    audioModel: "Speech recognition (Whisper)",
    transcript: "selamat pagi semuanya terima kasih sudah datang hari ini",
    transcriptNote: "Sample clip, transcribed in Indonesian.",
    keys: {
      title: "Per-client API keys",
      text: "Give every app or team its own key. Revoke one without touching the rest.",
      points: ["Choose which models the gateway exposes.", "One gateway, OpenAI-compatible, for chat and audio."],
      alt: "The Deploy API access tab: the gateway address for clients, the list of exposed models, and two named API keys, production and staging.",
      window: "Deploy · API access",
      open: "Open the screenshot at full size",
      demo: "Try the demo",
    },
    ask: "Can I change my delivery address?",
    reply: {
      base: "You can usually change it in your account settings. Contact support if you need help.",
      "support-faq": "Yes, until the order ships. Open the order, then Edit address.",
      "contracts-summary": "The contract allows address changes with written notice, clause 4.2.",
      "invoice-reader": "Send the invoice image and I will read the address field.",
    } as Record<string, string>,
  },
  id: {
    title: "Sajikan model Anda lewat satu API.",
    lede: "Adapter LoRA hasil fine-tune bisa berbagi satu model dasar di GPU dengan vLLM, dan dimuat atau dilepas tanpa restart. Aplikasi Anda memilih satu lewat nama model.",
    mobileLede: "Adapter LoRA berbagi satu model dasar di GPU dan bisa dimuat atau dilepas tanpa restart. Aplikasi memilih lewat nama model.",
    example: "Contoh",
    panel: "Model terlatih Anda · nyalakan atau matikan langsung",
    base: "Model dasar bersama",
    use: {
      "support-faq": "Jawaban layanan pelanggan",
      "contracts-summary": "Ringkasan kontrak",
      "invoice-reader": "Membaca invoice",
    } as Record<string, string>,
    on: "aktif",
    off: "nonaktif",
    pick: "Model yang dipanggil",
    modes: { label: "Endpoint", chat: "Chat", audio: "Transkripsi" },
    audioModel: "Speech recognition (Whisper)",
    transcript: "selamat pagi semuanya terima kasih sudah datang hari ini",
    transcriptNote: "Klip contoh, ditranskripsi dalam bahasa Indonesia.",
    keys: {
      title: "API key per klien",
      text: "Beri setiap aplikasi atau tim key-nya sendiri. Cabut satu tanpa mengganggu yang lain.",
      points: ["Tentukan model mana yang dibuka oleh gateway.", "Satu gateway kompatibel OpenAI, untuk chat dan audio."],
      alt: "Tab API access di Deploy: alamat gateway untuk klien, daftar model yang dibuka, dan dua API key bernama, production dan staging.",
      window: "Deploy · API access",
      open: "Buka tangkapan layar dalam ukuran penuh",
      demo: "Coba demo",
    },
    ask: "Bisa ganti alamat pengiriman?",
    reply: {
      base: "Biasanya bisa diubah di pengaturan akun. Hubungi support jika butuh bantuan.",
      "support-faq": "Bisa, selama pesanan belum dikirim. Buka pesanan, lalu Ubah alamat.",
      "contracts-summary": "Kontrak mengizinkan perubahan alamat dengan pemberitahuan tertulis, pasal 4.2.",
      "invoice-reader": "Kirim foto invoice-nya, nanti saya baca bagian alamatnya.",
    } as Record<string, string>,
  },
}

export function ServeSection({ lang }: { lang: Lang }) {
  const t = COPY[lang]
  const [adapters, setAdapters] = useState(START)
  const [model, setModel] = useState("support-faq")
  const [mode, setMode] = useState<"chat" | "audio">("chat")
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
        title={t.title}
        lede={t.lede}
        mobileLede={t.mobileLede}
      />
      <div className="mt-10 grid gap-3 lg:grid-cols-[420px_minmax(0,1fr)]">
        <div className="rounded-panel bg-card p-4 sm:p-6">
          <p className="flex items-center justify-between gap-3 text-[13px] font-medium text-muted">
            {t.panel}
            <span className="shrink-0 rounded-full bg-fg/5 px-2.5 py-1 text-[12px]">{t.example}</span>
          </p>
          <div className="mt-3.5 flex items-center justify-between rounded-card bg-navy px-4 py-3.5 text-white">
            <span>
              <span className="block font-medium">{t.base}</span>
              <span className="block text-[12px] text-white/65">{BASE_MODEL} · vLLM</span>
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
                  aria-label={`${t.use[a.name]} (${a.name}), ${a.on ? t.on : t.off}`}
                  onClick={() => toggle(a.name)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-[12px] bg-white px-3.5 py-3 text-left transition-[opacity,transform] duration-200 ease-out-soft hover:translate-x-0.5",
                    !a.on && "bg-white/55 text-muted"
                  )}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-medium">{t.use[a.name]}</span>
                    <span className="block truncate text-[12px] text-muted">LoRA · {a.name}</span>
                  </span>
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
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <div role="group" aria-label={t.modes.label} className="inline-flex gap-0.5 rounded-full bg-white/[0.07] p-[3px] font-sans">
              {(["chat", "audio"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={mode === m}
                  onClick={() => setMode(m)}
                  className={cn(
                    "h-7 rounded-full px-3 text-[12px] transition-colors duration-200",
                    mode === m ? "bg-white text-fg" : "text-[#c9c4dd] hover:text-white"
                  )}
                >
                  {t.modes[m]}
                </button>
              ))}
            </div>
            {mode === "chat" && (
              <div role="group" aria-label={t.pick} className="flex flex-wrap gap-1.5">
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
            )}
            <span className="rounded-full bg-white/[0.07] px-2.5 py-1 font-sans text-[12px] text-[#c9c4dd] sm:ml-auto">{t.example}</span>
          </div>
          <pre className="m-0 break-words whitespace-pre-wrap">
            {mode === "chat" ? (
              <code>
                <span className={CODE.prompt}>$</span> <span className={CODE.command}>curl</span>{" "}
                <span className={CODE.string}>
                  <span className="sm:hidden">$LLMOPS</span>
                  <span className="max-sm:hidden">https://llmops.example.com</span>/v1/chat/completions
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
                  {"         "}&quot;content&quot;: &quot;{t.ask}&quot;{"}"}]{"}"}&apos;
                </span>
              </code>
            ) : (
              <code>
                <span className={CODE.prompt}>$</span> <span className={CODE.command}>curl</span>{" "}
                <span className={CODE.string}>
                  <span className="sm:hidden">$LLMOPS</span>
                  <span className="max-sm:hidden">https://llmops.example.com</span>/v1/audio/transcriptions
                </span>{" "}
                \{"\n"}
                {"  "}
                <span className={CODE.flag}>-H</span> <span className={CODE.string}>&quot;Authorization: Bearer $KEY&quot;</span> \{"\n"}
                {"  "}
                <span className={CODE.flag}>-F</span> <span className={CODE.string}>file=@clip.wav</span> \{"\n"}
                {"  "}
                <span className={CODE.flag}>-F</span> <span className={CODE.string}>model=</span>
                <span className={CODE.key}>whisper-small-id</span>
              </code>
            )}
          </pre>
          <div aria-live="polite" className="border-t border-white/10 pt-4 font-sans text-[14px] leading-normal">
            {mode === "chat" ? (
              <>
                <p className="mb-1.5 text-[12px] text-[#8c87a6]">{current} · vLLM</p>
                <p key={current} className="ll-in">
                  {t.reply[current]}
                </p>
              </>
            ) : (
              <>
                <p className="mb-1.5 text-[12px] text-[#8c87a6]">whisper-small-id · {t.audioModel}</p>
                <p key="audio" className="ll-in">
                  {t.transcript}
                </p>
                <p className="mt-1.5 text-[12px] text-[#8c87a6]">{t.transcriptNote}</p>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="mt-3 grid items-center gap-6 rounded-panel bg-card p-4 sm:p-6 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:gap-10 lg:p-8">
        <div>
          <h3 className="text-[1.5rem] leading-[1.1] font-semibold tracking-[-0.035em] text-balance lg:text-[1.75rem]">{t.keys.title}</h3>
          <p className="mt-3 text-[15px] leading-normal text-fg-soft">{t.keys.text}</p>
          <ul className="mt-4 grid gap-2.5">
            {t.keys.points.map((p) => (
              <li key={p} className="flex gap-3 text-[15px] leading-normal text-fg-soft">
                <span aria-hidden="true" className="mt-[0.55em] size-1.5 shrink-0 rounded-full bg-accent" />
                {p}
              </li>
            ))}
          </ul>
          <PillLink href={DEMO_URL} icon="external" external className="mt-6">
            {t.keys.demo}
          </PillLink>
        </div>
        <ScreenWindow shot={SCREENS.deployAccess} alt={t.keys.alt} label={t.keys.window} open={t.keys.open} sizes="(min-width: 1280px) 760px, (min-width: 1024px) 60vw, 100vw" />
      </div>
    </section>
  )
}
