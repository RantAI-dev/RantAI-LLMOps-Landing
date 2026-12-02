import { TopBar } from "@/components/home/top-bar"
import { SiteFooter } from "@/components/home/site-footer"
import { SmoothScroll } from "@/components/home/smooth-scroll"
import { Hero } from "@/components/home/hero"
import { MethodsSection } from "@/components/home/methods-section"
import { RetentionSection } from "@/components/home/retention-section"
import { ServeSection } from "@/components/home/serve-section"
import { FAQ, FaqSection } from "@/components/home/faq-section"

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "RantAI LLMOps",
    applicationCategory: "DeveloperApplication",
    description: "Fine-tune, evaluate and serve open models on your own GPU server.",
    url: "https://llmops.rantai.dev/",
    publisher: { "@type": "Organization", name: "RantAI", url: "https://rantai.dev" },
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  },
]

/**
 * The landing page tells one run, top to bottom: a dataset goes in (hero),
 * how it is trained (methods), whether it got worse at anything (evals),
 * and how apps call it (serve), then the footer's invitation to do it.
 */
export default function HomePage() {
  return (
    <div id="top" className="min-h-dvh bg-page font-sans text-fg">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <a
        href="#main"
        className="fixed top-3 left-3 z-[60] -translate-y-20 rounded-full bg-fg px-4 py-2 text-sm font-medium text-page transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>
      <SmoothScroll />
      <TopBar />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <MethodsSection />
        <RetentionSection />
        <ServeSection />
        <FaqSection />
      </main>
      <SiteFooter />
    </div>
  )
}
