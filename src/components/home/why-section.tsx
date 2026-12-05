"use client"

import { CloudUpload, KeyRound, ReceiptText, RefreshCcw, ServerCog, Wallet, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import type { Lang } from "@/lib/i18n"
import { LlmopsMark, useInView } from "@/components/home/shared"
import { SectionHead } from "@/components/home/section-head"

/*
 * Why run your own model at all: three differences from a hosted chatbot,
 * each one true of self-hosting with LLMOps (the README: everything runs on
 * the customer's GPU server; a fine-tune is an adapter file on that server
 * over an open base model). No prices or savings figures are claimed; the
 * cost row only shows the shape: a bill that grows per message against a
 * server that costs the same.
 */

type Cell = { icon: LucideIcon; text: string; sub?: string }
type Row = { label: string; hosted: Cell; own: Cell; chart?: boolean }

const COPY: Record<Lang, { title: string; lede: string; mobileLede: string; hosted: [string, string]; own: string; ownShort: string; rows: Row[]; chart: [string, string] }> = {
  en: {
    title: "Why not a cloud AI service?",
    lede: "A cloud AI service is fine for general questions. Your business data is a different matter.",
    mobileLede: "Fine for general questions. Your business data is different.",
    hosted: ["Cloud AI service", "ChatGPT, Gemini and the like"],
    own: "Your own model with LLMOps",
    ownShort: "With LLMOps",
    chart: ["Per message", "Your server"],
    rows: [
      {
        label: "Your data",
        hosted: { icon: CloudUpload, text: "Sent to the provider’s servers" },
        own: { icon: ServerCog, text: "Stays on your server", sub: "Fits government and regulated work" },
      },
      {
        label: "Cost",
        hosted: { icon: ReceiptText, text: "A bill for every message" },
        own: { icon: Wallet, text: "Your GPU server, a fixed cost", sub: "Busy months cost the same" },
        chart: true,
      },
      {
        label: "Control",
        hosted: { icon: RefreshCcw, text: "The provider can change or retire it" },
        own: { icon: KeyRound, text: "Yours to keep", sub: "No outside update changes its answers" },
      },
    ],
  },
  id: {
    title: "Kenapa tidak pakai AI di cloud?",
    lede: "Layanan AI di cloud cocok untuk pertanyaan umum. Untuk data bisnis Anda, lain ceritanya.",
    mobileLede: "Cocok untuk hal umum. Data bisnis Anda lain cerita.",
    hosted: ["Layanan AI di cloud", "ChatGPT, Gemini, dan sejenisnya"],
    own: "Model Anda sendiri dengan LLMOps",
    ownShort: "Dengan LLMOps",
    chart: ["Per pesan", "Server Anda"],
    rows: [
      {
        label: "Data Anda",
        hosted: { icon: CloudUpload, text: "Dikirim ke server penyedia" },
        own: { icon: ServerCog, text: "Tetap di server Anda", sub: "Cocok untuk instansi dan data yang diatur ketat" },
      },
      {
        label: "Biaya",
        hosted: { icon: ReceiptText, text: "Tagihan untuk setiap pesan" },
        own: { icon: Wallet, text: "Server GPU Anda, biaya tetap", sub: "Bulan sibuk, biaya tetap sama" },
        chart: true,
      },
      {
        label: "Kendali",
        hosted: { icon: RefreshCcw, text: "Penyedia bisa mengubah atau menghentikannya" },
        own: { icon: KeyRound, text: "Milik Anda sepenuhnya", sub: "Tidak ada update luar yang mengubah jawabannya" },
      },
    ],
  },
}

/** The cost row's picture: one line climbs with every message, the other stays flat. */
function CostLine({ rising, shown, label }: { rising: boolean; shown: boolean; label: string }) {
  return (
    <span aria-hidden="true" className="flex shrink-0 flex-col items-end gap-1">
      <svg width="96" height="34" viewBox="0 0 96 34" className="overflow-visible">
        <line x1="2" y1="32" x2="94" y2="32" stroke="var(--color-line)" strokeWidth="1" />
        <path
          d={rising ? "M2 30 L20 26 L38 23 L56 16 L74 11 L94 3" : "M2 18 L94 18"}
          fill="none"
          stroke={rising ? "var(--color-faint)" : "var(--color-accent)"}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray="1"
          style={{ strokeDashoffset: shown ? 0 : 1, transition: "stroke-dashoffset 1.2s cubic-bezier(0.22,1,0.36,1) .2s" }}
        />
      </svg>
      <span className={cn("text-[11px] font-medium", rising ? "text-muted" : "text-accent-ink")}>{label}</span>
    </span>
  )
}

function CellView({ cell, own, chart, tag }: { cell: Cell; own: boolean; chart?: React.ReactNode; tag: string }) {
  const Icon = cell.icon
  return (
    <div className="flex items-start gap-3">
      <span aria-hidden="true" className={cn("grid size-9 shrink-0 place-items-center rounded-full", own ? "bg-accent-pale text-accent-ink" : "bg-card-2 text-muted")}>
        <Icon className="size-[18px]" strokeWidth={1.8} />
      </span>
      <span className="min-w-0 flex-1 pt-1.5">
        <span className="mb-0.5 block text-[12px] text-muted lg:hidden">{tag}</span>
        <span className={cn("block text-[15px] leading-snug", own ? "font-semibold text-fg" : "text-fg-soft")}>{cell.text}</span>
        {cell.sub && <span className="mt-0.5 block text-[13px] leading-snug text-muted">{cell.sub}</span>}
      </span>
      {chart}
    </div>
  )
}

export function WhySection({ lang }: { lang: Lang }) {
  const t = COPY[lang]
  const [ref, inView] = useInView<HTMLDivElement>(0.35, true)
  return (
    <section aria-labelledby="why-title" id="why" className="mx-auto max-w-[1280px] px-5 pt-24 lg:px-8 lg:pt-32">
      <SectionHead id="why-title" title={t.title} lede={t.lede} mobileLede={t.mobileLede} />

      <div ref={ref} className="mt-10 rounded-panel bg-card p-3 sm:p-6 lg:p-8">
        {/* Desktop: a three-column comparison; the own-model column is one raised white strip. */}
        <div role="table" aria-label={t.title} className="grid lg:grid-cols-[180px_minmax(0,1fr)_minmax(0,1fr)]">
          <div role="row" className="contents max-lg:hidden">
            <span role="columnheader">
              <span className="sr-only">{lang === "id" ? "Hal" : "What"}</span>
            </span>
            <span role="columnheader" className="px-6 pt-5 pb-4">
              <span className="block text-[15px] font-semibold text-fg-soft">{t.hosted[0]}</span>
              <span className="block text-[13px] text-muted">{t.hosted[1]}</span>
            </span>
            <span role="columnheader" className="flex items-start gap-2.5 rounded-t-card bg-white px-6 pt-5 pb-4">
              <LlmopsMark className="mt-[3px] h-4 w-auto shrink-0" />
              <span className="text-[15px] font-semibold">{t.own}</span>
            </span>
          </div>
          {t.rows.map((r, i) => {
            const last = i === t.rows.length - 1
            return (
              <div role="row" key={r.label} className="contents">
                <span
                  role="rowheader"
                  className={cn(
                    "px-2 pt-4 pb-2 text-[13px] font-medium text-muted lg:px-0 lg:pt-[31px] lg:pb-6 lg:text-[15px] lg:text-fg",
                    i > 0 && "lg:border-t lg:border-fg/[0.07]"
                  )}
                >
                  {r.label}
                </span>
                <div role="cell" className={cn("rounded-t-card bg-white/55 p-4 lg:rounded-none lg:bg-transparent lg:px-6 lg:py-6", i > 0 && "lg:border-t lg:border-fg/[0.07]")}>
                  <CellView cell={r.hosted} own={false} tag={t.hosted[0]} chart={r.chart && <CostLine rising shown={inView} label={t.chart[0]} />} />
                </div>
                <div
                  role="cell"
                  className={cn(
                    "rounded-b-card bg-white p-4 lg:rounded-none lg:px-6 lg:py-6",
                    i > 0 && "lg:shadow-[inset_0_1px_0_rgb(13_11_24/0.07)]",
                    last && "lg:rounded-b-card"
                  )}
                >
                  <CellView cell={r.own} own tag={t.ownShort} chart={r.chart && <CostLine rising={false} shown={inView} label={t.chart[1]} />} />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
