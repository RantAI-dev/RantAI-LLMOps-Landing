import { Check } from "lucide-react"

import type { Lang } from "@/lib/i18n"
import { DEMO_URL } from "@/lib/site"
import { PillLink } from "@/components/home/shared"
import { ScreenWindow } from "@/components/home/screen-window"
import { SectionHead } from "@/components/home/section-head"
import { SCREENS } from "@/lib/screens"

/*
 * Retention (RantAI-LLMOps src/modules/evals/components/retention-view.tsx):
 * the Evaluate page can run standard benchmarks (ARC Easy, WinoGrande,
 * HellaSwag) on the original model and on the fine-tune and show the scores
 * side by side; a drop larger than the measurement error is flagged. The page
 * says only that: no scores, no verdicts, no sample numbers.
 */

const COPY = {
  en: {
    title: "Compare with the original.",
    lede: "Training on your data can make a model worse at other things. Evaluate runs the same standard tests on the original model and on your fine-tune, so you can compare them before you use it.",
    mobileLede: "Run the same standard tests on the original model and on your fine-tune, and compare them before you use it.",
    list: [
      "Run the same standard tests (such as ARC Easy, WinoGrande and HellaSwag) on both models.",
      "See the scores of the original and the fine-tune side by side.",
      "A drop larger than the measurement error is flagged.",
    ],
    demo: "See it in the demo",
    window: "Evaluate · benchmarks",
    alt: "The Evaluate page, benchmarks tab: a form to run a standard benchmark on any model, and the run history below it.",
    open: "Open the screenshot at full size",
  },
  id: {
    title: "Bandingkan dengan model aslinya.",
    lede: "Pelatihan dengan data Anda bisa membuat model lebih buruk di hal lain. Evaluate menjalankan tes standar yang sama pada model asli dan hasil fine-tune Anda, sehingga bisa dibandingkan sebelum dipakai.",
    mobileLede: "Jalankan tes standar yang sama pada model asli dan hasil fine-tune Anda, lalu bandingkan sebelum dipakai.",
    list: [
      "Jalankan tes standar yang sama (seperti ARC Easy, WinoGrande, dan HellaSwag) pada kedua model.",
      "Lihat skor model asli dan hasil fine-tune berdampingan.",
      "Penurunan yang lebih besar dari margin kesalahan pengukuran akan ditandai.",
    ],
    demo: "Lihat di demo",
    window: "Evaluate · benchmark",
    alt: "Halaman Evaluate, tab benchmark: formulir untuk menjalankan benchmark standar pada model mana pun, dan riwayat hasilnya di bawah.",
    open: "Buka tangkapan layar dalam ukuran penuh",
  },
}

export function RetentionSection({ lang }: { lang: Lang }) {
  const t = COPY[lang]
  return (
    <section aria-labelledby="evals-title" id="evals" className="mx-auto max-w-[1280px] px-5 pt-24 lg:px-8 lg:pt-32">
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
        <div>
          <SectionHead id="evals-title" title={t.title} lede={t.lede} mobileLede={t.mobileLede} />
          <ul className="mt-8 grid max-w-[40rem] gap-3">
            {t.list.map((x) => (
              <li key={x} className="flex gap-3 text-[16px] leading-normal text-fg-soft">
                <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-accent-ink" strokeWidth={2.25} />
                {x}
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <PillLink href={DEMO_URL} icon="external" external>
              {t.demo}
            </PillLink>
          </div>
        </div>
        <ScreenWindow shot={SCREENS.evalsBenchmarks} alt={t.alt} label={t.window} open={t.open} sizes="(min-width: 1280px) 720px, (min-width: 1024px) 58vw, 100vw" className="lg:mt-4" />
      </div>
    </section>
  )
}
