import type { Lang } from "@/lib/i18n"
import { TopBar } from "@/components/home/top-bar"
import { SiteFooter } from "@/components/home/site-footer"
import { SmoothScroll } from "@/components/home/smooth-scroll"
import { Hero } from "@/components/home/hero"
import { ExampleSection } from "@/components/home/example-section"
import { WhySection } from "@/components/home/why-section"
import { ProductTour } from "@/components/home/product-tour"
import { MethodsSection } from "@/components/home/methods-section"
import { RetentionSection } from "@/components/home/retention-section"
import { SpeechSection } from "@/components/home/speech-section"
import { EdgeSection } from "@/components/home/edge-section"
import { ServeSection } from "@/components/home/serve-section"
import { FAQ, FaqSection } from "@/components/home/faq-section"

const SKIP = { en: "Skip to content", id: "Langsung ke konten" }

/**
 * The landing page tells one story, top to bottom: what it is (hero), why a
 * general model is not enough (example), why run your own (why), then the
 * product itself (the tour of the real console), how it is taught (methods),
 * whether it got worse at anything (evals), speech, CPU and edge, and how
 * apps use it (serve), then the footer's invitation to try the demo.
 */
export function HomePage({ lang }: { lang: Lang }) {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "RantAI LLMOps",
      applicationCategory: "DeveloperApplication",
      inLanguage: lang,
      description:
        lang === "id"
          ? "Latih model AI open source dengan contoh Anda sendiri, periksa hasilnya, dan jalankan di server GPU Anda."
          : "Train an open AI model on your own examples, check it, and run it for your apps on your own GPU server.",
      url: lang === "id" ? "https://llmops.rantai.dev/id" : "https://llmops.rantai.dev/",
      publisher: { "@type": "Organization", name: "RantAI", url: "https://rantai.dev" },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      inLanguage: lang,
      mainEntity: FAQ[lang].map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ]

  return (
    <div id="top" className="min-h-dvh bg-page font-sans text-fg">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <a
        href="#main"
        className="fixed top-3 left-3 z-[60] -translate-y-20 rounded-full bg-fg px-4 py-2 text-sm font-medium text-page transition-transform focus:translate-y-0"
      >
        {SKIP[lang]}
      </a>
      <SmoothScroll />
      <TopBar lang={lang} />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero lang={lang} />
        <ExampleSection lang={lang} />
        <WhySection lang={lang} />
        <ProductTour lang={lang} />
        <MethodsSection lang={lang} />
        <RetentionSection lang={lang} />
        <SpeechSection lang={lang} />
        <EdgeSection lang={lang} />
        <ServeSection lang={lang} />
        <FaqSection lang={lang} />
      </main>
      <SiteFooter lang={lang} />
    </div>
  )
}
