import { Plus } from "lucide-react"

import { CONTACT_EMAIL } from "@/lib/site"
import { SectionHead } from "@/components/home/section-head"

/**
 * Short answers to what a first-time visitor asks. Every answer is backed by
 * the product repository (README, feature-status.ts); nothing about price,
 * hardware or licence is claimed.
 */
export const FAQ = [
  {
    q: "What is LLMOps?",
    a: "One console to fine-tune open models on your own data, check them against their base model, and serve them to your apps.",
  },
  {
    q: "Where does it run?",
    a: "On your own GPU server, as Docker containers. Datasets can come from local disk, an S3 or MinIO bucket, a URL or Hugging Face.",
  },
  {
    q: "Which models can I train?",
    a: "Open models such as Qwen, Llama, Gemma and SEA-LION, with LoRA. You can train for text, images, speech, reasoning or typed decisions.",
  },
  {
    q: "How do my apps use the models?",
    a: "Through an OpenAI-compatible API served by vLLM, SGLang or Ollama. Each fine-tune is an adapter your app picks by name.",
  },
  {
    q: "What does it cost?",
    a: `It depends on your setup. Write to ${CONTACT_EMAIL} and we will plan it with you.`,
  },
] as const

export function FaqSection() {
  return (
    <section aria-labelledby="faq-title" id="faq" className="mx-auto grid max-w-[1280px] gap-10 px-5 pt-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-16 lg:px-8 lg:pt-32">
      <SectionHead id="faq-title" title="Questions, answered." lede="The short version. For anything else, talk to us." />
      <div className="border-t border-fg/10">
        {FAQ.map((f) => (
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
