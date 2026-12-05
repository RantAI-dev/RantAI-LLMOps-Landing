/**
 * Two languages, as on the other RantAI sites: English at `/`, Indonesian at
 * `/id`. Every section takes `lang` and keeps its copy next to its markup as
 * `{ en, id }`. Indonesian is written for Indonesian readers ("Anda",
 * technical terms in English), never translated word for word, and a heading
 * never runs to more lines than its English one.
 *
 * Sample questions and answers in the mocks are the visitor's own kind of
 * data, so they follow the page's language.
 */
export type Lang = "en" | "id"

export const HOME: Record<Lang, string> = { en: "/", id: "/id" }

/** 2,140 · 71.2 in English; 2.140 · 71,2 in Indonesian. */
export function num(lang: Lang, value: number, digits = 0) {
  return value.toLocaleString(lang === "id" ? "id-ID" : "en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits })
}
