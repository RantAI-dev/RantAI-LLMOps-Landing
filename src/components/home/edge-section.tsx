import { Check } from "lucide-react"

import { DEMO_URL } from "@/lib/site"
import { SCREENS } from "@/lib/screens"
import { num, type Lang } from "@/lib/i18n"
import { PillLink } from "@/components/home/shared"
import { ScreenWindow } from "@/components/home/screen-window"
import { SectionHead } from "@/components/home/section-head"

/*
 * CPU and edge. The numbers are RantAI's own Peregrine CPU benchmarks, run on
 * the CPU of an NVIDIA GB10 (Arm), Dec 2026: prefill and decode speed in
 * tokens per second, peak RAM. The signed download link lasts one hour and a
 * wrong or expired signature is refused (401).
 */

// [model, quant, prefill tok/s, decode tok/s, peak RAM (MB)]
const ROWS: { model: { en: string; id: string }; quant: string; prefill: number; decode: number; ram: number }[] = [
  { model: { en: "Qwen2.5-0.5B", id: "Qwen2.5-0.5B" }, quant: "Q4_K_M", prefill: 731.6, decode: 180.5, ram: 503 },
  { model: { en: "Qwen2.5-0.5B", id: "Qwen2.5-0.5B" }, quant: "Q8_0", prefill: 1147.8, decode: 158.6, ram: 617 },
  { model: { en: "Fine-tuned 0.5B", id: "Fine-tune 0.5B" }, quant: "Q4_K_M", prefill: 732.7, decode: 171.1, ram: 479 },
  { model: { en: "Qwen3-1.7B", id: "Qwen3-1.7B" }, quant: "Q4_K_M", prefill: 291.1, decode: 60.1, ram: 1290 },
]

const COPY = {
  en: {
    title: ["Runs where", "there is no GPU."],
    lede: "Export a fine-tune to GGUF, benchmark it on CPU, and hand edge machines a signed download link that expires in an hour.",
    mobileLede: "Export a fine-tune to GGUF, benchmark it on CPU, and hand edge machines a signed link that expires in an hour.",
    points: [
      "Benchmark every export on CPU before it ships.",
      "Signed download links last one hour. A wrong or expired signature is refused.",
      "Track your edge machines: health check and install command.",
    ],
    big: "180 tokens/s",
    bigNote: "decode speed, Qwen2.5-0.5B Q4_K_M, with 503 MB of RAM at peak",
    cols: { model: "Model", decode: "Decode", prefill: "Prefill", ram: "Peak RAM" },
    unit: "Tokens per second",
    label: "Measured on the CPU of an NVIDIA GB10 (Arm), Dec 2026.",
    demo: "See it in the demo",
    open: "Open the screenshot at full size",
    window: "Deploy · CPU / Edge",
    alt: "The Deploy CPU and Edge tab: a table of CPU benchmarks with prefill and decode speed for each export, and a list of edge machines with their status and install command.",
  },
  id: {
    title: ["Jalan di tempat", "tanpa GPU."],
    lede: "Ekspor hasil fine-tune ke GGUF, ukur di CPU, lalu berikan ke mesin edge lewat link unduhan bertanda tangan yang kedaluwarsa dalam satu jam.",
    mobileLede: "Ekspor ke GGUF, ukur di CPU, lalu bagikan ke mesin edge lewat link bertanda tangan yang kedaluwarsa dalam satu jam.",
    points: [
      "Ukur setiap hasil ekspor di CPU sebelum dikirim.",
      "Link unduhan bertanda tangan berlaku satu jam. Tanda tangan yang salah atau kedaluwarsa ditolak.",
      "Pantau mesin edge Anda: cek kesehatan dan perintah instalasi.",
    ],
    big: "180 token/dtk",
    bigNote: "kecepatan decode, Qwen2.5-0.5B Q4_K_M, dengan RAM puncak 503 MB",
    cols: { model: "Model", decode: "Decode", prefill: "Prefill", ram: "RAM puncak" },
    unit: "Token per detik",
    label: "Diukur di CPU NVIDIA GB10 (Arm), Des 2026.",
    demo: "Lihat di demo",
    open: "Buka tangkapan layar dalam ukuran penuh",
    window: "Deploy · CPU / Edge",
    alt: "Tab CPU dan Edge di Deploy: tabel benchmark CPU dengan kecepatan prefill dan decode untuk setiap hasil ekspor, serta daftar mesin edge beserta status dan perintah instalasinya.",
  },
}

const ram = (lang: Lang, mb: number) => (mb >= 1000 ? `${num(lang, mb / 1000, 2)} GB` : `${num(lang, mb)} MB`)

export function EdgeSection({ lang }: { lang: Lang }) {
  const t = COPY[lang]
  return (
    <section aria-labelledby="edge-title" id="edge" className="mx-auto max-w-[1280px] px-5 pt-24 lg:px-8 lg:pt-32">
      <SectionHead
        id="edge-title"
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
      <div className="mt-10 grid gap-3 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="rounded-panel bg-navy p-5 text-white sm:p-7">
          <p className="text-[2.75rem] leading-none font-semibold tracking-[-0.05em] tabular-nums sm:text-[3.5rem]">{t.big}</p>
          <p className="mt-2 text-[15px] leading-normal text-white/75">{t.bigNote}</p>
          <div className="mt-6 overflow-hidden rounded-card bg-white/[0.06]">
            <table className="w-full border-collapse text-left text-[13px] sm:text-[14px]">
              <caption className="sr-only">{t.unit}</caption>
              <thead>
                <tr className="text-[12px] text-white/60">
                  <th scope="col" className="px-3 py-2.5 font-medium sm:px-4">
                    {t.cols.model}
                  </th>
                  <th scope="col" className="px-2 py-2.5 text-right font-medium">
                    {t.cols.decode}
                  </th>
                  <th scope="col" className="px-2 py-2.5 text-right font-medium">
                    {t.cols.prefill}
                  </th>
                  <th scope="col" className="px-3 py-2.5 text-right font-medium sm:px-4">
                    {t.cols.ram}
                  </th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map((r) => (
                  <tr key={r.model.en + r.quant} className="border-t border-white/10">
                    <th scope="row" className="px-3 py-2.5 text-left font-normal sm:px-4">
                      <span className="whitespace-nowrap">{r.model[lang]}</span>
                      <span className="block font-mono text-[11.5px] text-white/60">{r.quant}</span>
                    </th>
                    <td className="px-2 py-2.5 text-right tabular-nums">{num(lang, r.decode, 1)}</td>
                    <td className="px-2 py-2.5 text-right tabular-nums">{num(lang, r.prefill, 1)}</td>
                    <td className="px-3 py-2.5 text-right whitespace-nowrap tabular-nums sm:px-4">{ram(lang, r.ram)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[12.5px] leading-normal text-white/60">
            {t.unit}. {t.label}
          </p>
        </div>
        <ul className="grid content-start gap-3 rounded-panel bg-card p-5 sm:p-7">
          {t.points.map((p) => (
            <li key={p} className="flex gap-3 text-[15px] leading-normal text-fg-soft">
              <Check aria-hidden="true" className="mt-0.5 size-[18px] shrink-0 text-accent" strokeWidth={2.25} />
              {p}
            </li>
          ))}
          <li className="pt-2">
            <PillLink href={DEMO_URL} icon="external" external>
              {t.demo}
            </PillLink>
          </li>
        </ul>
      </div>
      <ScreenWindow shot={SCREENS.deployEdge} alt={t.alt} label={t.window} open={t.open} sizes="(min-width: 1280px) 1200px, 100vw" className="mt-3" />
    </section>
  )
}
