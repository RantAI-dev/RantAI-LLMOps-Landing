# RantAI LLMOps — Landing Page

Marketing site for **RantAI LLMOps**, the self-hosted console that takes an open model
from a dataset to a live endpoint: fine-tune, evaluate against the base model, serve.

It is one of the RantAI product sites. The navbar, footer, language switch and smooth
scrolling are ports of rantai.dev (by way of the Claw and Agents sites), so the family
reads as one; the page itself tells LLMOps's own story.

## Stack

| | |
|---|---|
| Framework | Next.js 15 (App Router) |
| UI | React 19 |
| Styling | Tailwind CSS v4 |
| Icons | lucide-react |
| Smooth scroll | Lenis (desktop only, off for reduced motion) |
| Type | Geist and Geist Mono via `next/font`; Poppins inside the console mocks only (the real app's font) |

## Getting started

```bash
bun install
bun run dev      # http://localhost:3005
```

Other scripts:

```bash
bun run build    # production build
bun run start    # serve the production build
bun run lint     # ESLint (next/core-web-vitals)
```

## Structure

```
src/
  app/
    (en)/              English at /: layout.tsx (metadata, <html lang="en">) + page.tsx
    (id)/              Indonesian at /id: layout.tsx (<html lang="id">) + id/page.tsx
    fonts.ts           Geist, Geist Mono, Poppins (shared by both layouts)
    globals.css        palette and motion
    icon.png, apple-icon.png, favicon.ico
  components/home/
    top-bar.tsx        family navbar (rantai.dev 1:1, LLMOps content)
    site-footer.tsx    family footer, footer-motion.tsx, social-icons.tsx
    footer-cta.tsx     LLMOps's own footer card
    smooth-scroll.tsx  Lenis
    home-page.tsx      section order + JSON-LD, for one language
    hero.tsx           the run: your examples → teach → check → use in your apps
    run-screens.tsx    the console screens the hero shows
    example-section.tsx  the same question before and after training
    why-section.tsx      why run your own model instead of a hosted chatbot
    methods-section.tsx, retention-section.tsx, serve-section.tsx, faq-section.tsx
    shared.tsx         logo mark, Chrome window, console shell, small UI pieces
  lib/
    site.ts            links, contact address, product list, nav anchors
    i18n.ts            languages (en at /, id at /id) and number formatting
```

## Palette

All colours are variables in `src/app/globals.css` (`@theme`). LLMOps's signature is an
indigo accent (`--color-accent`, `--color-accent-pale`, `--color-accent-ink`) on a slightly
violet grey; the main button is navy `#050a30`, as on every RantAI site. Swap the accent
there and the whole page follows.

The console mocks keep the real app's own look (its warm off-white tokens and Poppins),
because they show the product as it is.

## Content rules

- Every product claim is traced to the RantAI-LLMOps repository (README,
  `src/lib/feature-status.ts`, the trainers).
- Sample data in the mocks is neutral and made up: no client names. The only real numbers
  are the ones measured on RantAI's own test server (speech recognition WER with its
  confidence interval, the base voice's CER, the CPU benchmarks), each with its hardware and
  test set beside it. Never quote fine-tuned voice numbers, customer logos, quotes or user counts.
- Product screenshots come from the public demo build (sample data only):
  `DEMO_URL=... OUT=/tmp/screens node scripts/capture-screens.mjs`, then
  `SRC=/tmp/screens node scripts/optimize-screens.mjs` (webp into `public/screens/`, sizes in
  `src/lib/screens.ts`). `node scripts/check-landing.mjs <url>` checks 1440 and 390 px.
- The demo link is `DEMO_URL` in `src/lib/site.ts` (`https://demo.llmops.rantai.dev`): use it
  everywhere, never another demo address.
- Plain words lead, technical terms follow small: a visitor who knows no ML should follow
  the page; SFT, LoRA, vLLM and the benchmark names stay as secondary detail.
- Each section keeps its copy as `{ en, id }` next to its markup. Indonesian is written for
  Indonesian readers ("Anda", technical terms in English), and a heading never runs to
  more lines than its English one.
- No pricing, offline or licence claims until they are confirmed. Hardware: only what
  the product README states (ready-made images for the DGX Spark, built from source elsewhere).
- RAG is not claimed: it is UI-only in the product today.
- Contact: `contacts@rantai.dev`.
