import { Plus } from "lucide-react"

import { CONTACT_EMAIL } from "@/lib/site"
import type { Lang } from "@/lib/i18n"
import { SectionHead } from "@/components/home/section-head"

/**
 * Short answers to what a first-time visitor asks, in plain words. Every
 * answer is backed by the product repository (README, feature-status.ts):
 * RAG is not claimed (it is UI-only in the app today), no price is claimed,
 * and the hardware answer says what the README says (ready-made images for
 * the DGX Spark, built from source elsewhere).
 */
export const FAQ: Record<Lang, { q: string; a: string }[]> = {
  en: [
    {
      q: "What does LLMOps do?",
      a: "It turns an open AI model into your own. You teach it with your examples, check it did not get worse at anything, and run it for your apps, all on your own server.",
    },
    {
      q: "What is fine-tuning?",
      a: "Teaching an existing AI model with your own examples, such as customer questions with your team’s answers. Afterwards it answers new questions in your words, format and rules.",
    },
    {
      q: "Fine-tuning or RAG (giving the model your documents)?",
      a: "They do different jobs. Fine-tuning changes how the model answers: tone, format, decisions. RAG looks facts up in your documents when a question comes in. LLMOps does fine-tuning; RAG is not part of it today.",
    },
    {
      q: "Does my data leave my server?",
      a: "No. Your examples, the training and the model’s answers all stay on your GPU server. Nothing is sent to an outside AI service.",
    },
    {
      q: "What hardware do I need?",
      a: "One GPU server. Ready-made images today are for the NVIDIA DGX Spark; on other (x86) servers they are built from source. We set it up with you.",
    },
    {
      q: "Which models can I train?",
      a: "Open models such as Qwen, Llama, Gemma and SEA-LION. You can teach them answers, step-by-step reasoning, a voice, decisions, or reading images and documents.",
    },
    {
      q: "How do my apps use the models?",
      a: "Through an OpenAI-compatible API (served by vLLM, SGLang or Ollama), so code written for the OpenAI API can call it. Each trained model has a name your app picks.",
    },
    {
      q: "Does it handle speech?",
      a: "Yes. Speech recognition (Whisper) and text-to-speech can be fine-tuned, evaluated and served from the same console, behind the same OpenAI-compatible gateway.",
    },
    {
      q: "Do we need a GPU for everything?",
      a: "Training needs a GPU. Small models can be exported to GGUF and served on CPU or edge machines; the console benchmarks them for you first.",
    },
    {
      q: "How do we know a fine-tune actually helped?",
      a: "Every evaluation can compare base and fine-tune on the same test set, with a 95% confidence interval on the difference.",
    },
    {
      q: "What does it cost?",
      a: `It depends on your setup. Write to ${CONTACT_EMAIL} and we will plan it with you.`,
    },
  ],
  id: [
    {
      q: "LLMOps itu untuk apa?",
      a: "Untuk menjadikan model AI open source sebagai model milik Anda. Anda mengajarinya dengan contoh sendiri, memastikan kemampuannya tidak turun, lalu menjalankannya untuk aplikasi Anda, semuanya di server sendiri.",
    },
    {
      q: "Apa itu fine-tuning?",
      a: "Mengajari model AI yang sudah ada dengan contoh dari Anda, misalnya pertanyaan pelanggan beserta jawaban tim Anda. Setelah itu, ia menjawab pertanyaan baru dengan kata, format, dan aturan Anda.",
    },
    {
      q: "Fine-tuning atau RAG (memberi model dokumen Anda)?",
      a: "Keduanya untuk hal berbeda. Fine-tuning mengubah cara model menjawab: gaya, format, dan keputusan. RAG mencari fakta di dokumen Anda saat ada pertanyaan. LLMOps untuk fine-tuning; RAG belum termasuk saat ini.",
    },
    {
      q: "Apakah data saya keluar dari server?",
      a: "Tidak. Contoh dari Anda, proses pelatihan, dan jawaban model semuanya tetap di server GPU Anda. Tidak ada yang dikirim ke layanan AI luar.",
    },
    {
      q: "Hardware apa yang dibutuhkan?",
      a: "Satu server GPU. Image siap pakai saat ini untuk NVIDIA DGX Spark; untuk server lain (x86), image dibangun dari source. Kami bantu memasangnya.",
    },
    {
      q: "Model apa saja yang bisa dilatih?",
      a: "Model open source seperti Qwen, Llama, Gemma, dan SEA-LION. Anda bisa mengajarinya menjawab, bernalar bertahap, berbicara dengan suara tertentu, memutuskan, atau membaca gambar dan dokumen.",
    },
    {
      q: "Bagaimana aplikasi saya memakai modelnya?",
      a: "Lewat API yang kompatibel dengan OpenAI (dilayani vLLM, SGLang, atau Ollama), jadi kode yang dibuat untuk API OpenAI bisa langsung memanggilnya. Setiap model terlatih punya nama yang dipilih aplikasi Anda.",
    },
    {
      q: "Apakah mendukung suara?",
      a: "Ya. Speech recognition (Whisper) dan text-to-speech bisa di-fine-tune, dievaluasi, dan dilayani dari konsol yang sama, lewat gateway kompatibel OpenAI yang sama.",
    },
    {
      q: "Apakah semuanya butuh GPU?",
      a: "Training butuh GPU. Model kecil bisa diekspor ke GGUF dan dilayani di CPU atau mesin edge; konsol mengukurnya dulu untuk Anda.",
    },
    {
      q: "Bagaimana kami tahu fine-tune benar-benar membantu?",
      a: "Setiap evaluasi bisa membandingkan model dasar dan hasil fine-tune pada test set yang sama, dengan interval kepercayaan 95% untuk selisihnya.",
    },
    {
      q: "Berapa biayanya?",
      a: `Tergantung kebutuhan Anda. Kirim email ke ${CONTACT_EMAIL}, kami bantu rencanakan.`,
    },
  ],
}

const COPY = {
  en: { title: "Questions, answered.", lede: "The short version. For anything else, talk to us." },
  id: { title: "Pertanyaan umum.", lede: "Versi singkatnya. Untuk hal lain, hubungi kami." },
}

export function FaqSection({ lang }: { lang: Lang }) {
  const t = COPY[lang]
  return (
    <section aria-labelledby="faq-title" id="faq" className="mx-auto grid max-w-[1280px] gap-10 px-5 pt-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-16 lg:px-8 lg:pt-32">
      <SectionHead id="faq-title" title={t.title} lede={t.lede} />
      <div className="border-t border-fg/10">
        {FAQ[lang].map((f) => (
          <details key={f.q} className="ll-faq group border-b border-fg/10">
            <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-4 py-4 text-[17px] font-medium transition-colors hover:text-accent-ink">
              {f.q}
              <Plus aria-hidden="true" className="ll-faq-icon size-5 shrink-0 text-muted transition-transform duration-300 ease-out-soft" />
            </summary>
            <p className="max-w-[60ch] pb-5 text-[15px] leading-relaxed text-muted">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
