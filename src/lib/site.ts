/**
 * Facts and links the landing page uses, in one place.
 *
 * Every product claim on the page is traced to the product repository
 * (RantAI-dev/RantAI-LLMOps: README, src/lib/feature-status.ts and the
 * trainers). Sample data in the console mocks is neutral and made up: no
 * client names, no real scores.
 */

export const CONTACT_EMAIL = "contacts@rantai.dev"

export const LINKS = {
  email: `mailto:${CONTACT_EMAIL}`,
  talk: `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("RantAI LLMOps")}`,
  github: "https://github.com/RantAI-dev",
  rantai: "https://rantai.dev",
} as const

/** rantai-page `src/lib/config.ts` → siteConfig.links. */
export const SOCIAL_LINKS = [
  { id: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/company/rantai-dev/home/" },
  { id: "github", label: "GitHub", href: "https://github.com/RantAI-dev" },
  { id: "instagram", label: "Instagram", href: "https://www.instagram.com/rantaidev" },
  { id: "youtube", label: "YouTube", href: "https://www.youtube.com/@RantAI-dev" },
] as const
export type SocialId = (typeof SOCIAL_LINKS)[number]["id"]

export const RANTAI_PRODUCTS = [
  { id: "agents", label: "RantAI Agents", href: "https://agents.rantai.dev/", logo: "/logo/agents-light.svg", ratio: 130 / 100 },
  { id: "claw", label: "RantAI Claw", href: "https://claw.rantai.dev/", logo: "/logo/claw-light.svg", ratio: 106 / 100 },
  { id: "llmops", label: "RantAI LLMOps", href: null, logo: "/logo/llmops-light.svg", ratio: 1 },
  { id: "lakehouse", label: "RantAI Lakehouse", href: "https://lakehouse.rantai.dev/", logo: "/logo/lakehouse-light.svg", ratio: 196 / 167 },
] as const

/** Top bar anchors, in page order. `spy` = the sections that light the item. */
export const NAV_ANCHORS = [
  { label: { en: "Why", id: "Kenapa" }, href: "#example", spy: ["example", "why"] },
  { label: { en: "Train", id: "Latih" }, href: "#methods", spy: ["methods"] },
  { label: { en: "Check", id: "Periksa" }, href: "#evals", spy: ["evals"] },
  { label: { en: "Serve", id: "Pakai" }, href: "#serve", spy: ["serve"] },
  { label: { en: "FAQ", id: "FAQ" }, href: "#faq", spy: ["faq"] },
] as const
