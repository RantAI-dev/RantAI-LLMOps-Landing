import { Check } from "lucide-react"

import { DEMO_URL } from "@/lib/site"
import { SCREENS } from "@/lib/screens"
import { num, type Lang } from "@/lib/i18n"
import { PillLink } from "@/components/home/shared"
import { ScreenWindow } from "@/components/home/screen-window"
import { SectionHead } from "@/components/home/section-head"

/*
 * Speech, end to end. Real numbers, measured on RantAI's own test server
 * (NVIDIA GB10), Dec 2026, each with its set and hardware:
 *  - Whisper small, FLEURS Indonesian test set (300 clips never trained on):
 *    WER 17.9% -> 16.6%, drop of 1.29 points, 95% interval [-2.06, -0.44].
 *  - Base Indonesian voice (MMS-TTS), 100 FLEURS sentences read back with the
 *    fine-tuned Whisper: CER 4.9%. Only the base voice is quoted: no
 *    fine-tuned voice number appears on this page. The voices are licensed
 *    for non-commercial use, so no audio from them is published here.
 */

const BASE_WER = 17.9
const TUNED_WER = 16.6
const DROP = 1.29 // points, from the unrounded rates (17.87% to 16.59%)
const CI = [-2.06, -0.44] as const

const COPY = {
  en: {
    title: ["Speech,", "end to end."],
    lede: "Upload recordings, fine-tune Whisper for your accent and vocabulary, measure word error rate with confidence intervals, and serve transcription and text-to-speech behind the same gateway.",
    mobileLede: "Fine-tune Whisper for your accent and vocabulary, measure it, and serve it behind the same gateway.",
    points: [
      "Upload audio datasets (WAV, MP3, FLAC), checked when you upload them.",
      "Fine-tune speech recognition and voices.",
      "Word and character error rates, with base vs fine-tune compare.",
      "Serve through /v1/audio/transcriptions and /v1/audio/speech.",
    ],
    proof: "Measured, not promised",
    wer: "Word error rate",
    base: "Whisper small, as downloaded",
    tuned: "After fine-tuning",
    drop: (d: string, lo: string, hi: string) => `A drop of ${d} points. The 95% interval of the drop, ${lo} to ${hi}, excludes zero.`,
    set: "FLEURS Indonesian test set, 300 clips the model never trained on.",
    where: "Measured on our test server (NVIDIA GB10), Dec 2026.",
    voice: "Voice, read back by Whisper",
    voiceNote: "Base Indonesian voice (MMS-TTS), 100 FLEURS sentences, character error rate on the round trip. MMS voices are licensed for non-commercial use.",
    demo: "Try it in the demo",
    open: "Open the screenshot at full size",
    shots: [
      { window: "Playground · speech", alt: "The Playground speech tab: a transcription of a short Indonesian clip, with its length, processing time and real-time factor." },
      { window: "Deploy · speech", alt: "The Deploy speech tab: a speech recognition engine and a text-to-speech engine, both ready, with the model name clients call." },
    ],
  },
  id: {
    title: ["Suara,", "dari awal sampai akhir."],
    lede: "Unggah rekaman, fine-tune Whisper untuk aksen dan kosakata Anda, ukur word error rate beserta interval kepercayaannya, lalu layani transkripsi dan text-to-speech lewat gateway yang sama.",
    mobileLede: "Fine-tune Whisper untuk aksen dan kosakata Anda, ukur hasilnya, lalu layani lewat gateway yang sama.",
    points: [
      "Unggah dataset audio (WAV, MP3, FLAC), diperiksa saat diunggah.",
      "Fine-tune speech recognition dan suara.",
      "Word dan character error rate, dengan perbandingan base vs fine-tune.",
      "Layani lewat /v1/audio/transcriptions dan /v1/audio/speech.",
    ],
    proof: "Terukur, bukan janji",
    wer: "Word error rate",
    base: "Whisper small, apa adanya",
    tuned: "Setelah fine-tune",
    drop: (d: string, lo: string, hi: string) => `Turun ${d} poin. Interval 95% dari penurunan itu, ${lo} sampai ${hi}, tidak mencakup nol.`,
    set: "Test set FLEURS bahasa Indonesia, 300 klip yang tidak pernah dipakai melatih model.",
    where: "Diukur di server uji kami (NVIDIA GB10), Des 2026.",
    voice: "Suara, dibaca balik oleh Whisper",
    voiceNote: "Suara dasar bahasa Indonesia (MMS-TTS), 100 kalimat FLEURS, character error rate pada putaran balik. Suara MMS berlisensi non-komersial.",
    demo: "Coba di demo",
    open: "Buka tangkapan layar dalam ukuran penuh",
    shots: [
      { window: "Playground · suara", alt: "Tab suara di Playground: transkripsi klip singkat berbahasa Indonesia, beserta durasi, waktu proses, dan real-time factor." },
      { window: "Deploy · suara", alt: "Tab suara di Deploy: engine speech recognition dan engine text-to-speech, keduanya siap, beserta nama model yang dipanggil klien." },
    ],
  },
}

export function SpeechSection({ lang }: { lang: Lang }) {
  const t = COPY[lang]
  const bars = [
    [t.base, BASE_WER, "bg-white/35"],
    [t.tuned, TUNED_WER, "bg-[#b9a8ff]"],
  ] as const

  return (
    <section aria-labelledby="speech-title" id="speech" className="mx-auto max-w-[1280px] px-5 pt-24 lg:px-8 lg:pt-32">
      <SectionHead
        id="speech-title"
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
      <div className="mt-10 grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <div className="flex flex-col gap-3">
          <ul className="grid gap-3 rounded-panel bg-card p-5 sm:p-7">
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

          <div className="flex flex-1 flex-col gap-6 rounded-panel bg-navy p-5 text-white sm:p-7">
            <span className="inline-flex items-center gap-2 self-start rounded-full bg-white/[0.08] px-3 py-1.5 text-sm font-medium">
              <span aria-hidden="true" className="size-2 rounded-full bg-[#4ade80]" />
              {t.proof}
            </span>
            <div>
              <p className="text-[13px] text-white/65">{t.wer}</p>
              <div className="mt-3 grid gap-3">
                {bars.map(([who, v, cls]) => (
                  <div key={who}>
                    <div className="flex items-baseline justify-between gap-3 text-[14px]">
                      <span className="text-white/80">{who}</span>
                      <span className="text-[1.75rem] leading-none font-semibold tracking-[-0.04em] tabular-nums">{num(lang, v, 1)}%</span>
                    </div>
                    <div className="mt-1.5 h-2 rounded-full bg-white/10">
                      <div className={`h-full rounded-full ${cls}`} style={{ width: `${(v / 20) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-[15px] leading-normal text-white/80">{t.drop(num(lang, DROP, 2), num(lang, CI[0], 2), num(lang, CI[1], 2))}</p>
              <p className="mt-2 text-[12.5px] leading-normal text-white/60">
                {t.set}
              </p>
            </div>
            <div className="border-t border-white/10 pt-5">
              <p className="flex items-baseline gap-3">
                <span className="text-[1.75rem] leading-none font-semibold tracking-[-0.04em] tabular-nums">{num(lang, 4.9, 1)}%</span>
                <span className="text-[14px] text-white/80">{t.voice}</span>
              </p>
              <p className="mt-2 text-[12.5px] leading-normal text-white/60">
                {t.voiceNote}
              </p>
            </div>
            <p className="mt-auto text-[12.5px] leading-normal text-white/60">{t.where}</p>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-3">
          {[SCREENS.playgroundSpeech, SCREENS.deploySpeech].map((shot, i) => (
            <ScreenWindow key={shot.src} shot={shot} alt={t.shots[i].alt} label={t.shots[i].window} open={t.open} sizes="(min-width: 1280px) 640px, (min-width: 1024px) 50vw, 100vw" />
          ))}
        </div>
      </div>
    </section>
  )
}
