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
    layout.tsx         metadata, fonts
    page.tsx           section order + JSON-LD
    globals.css        palette and motion
    icon.png, apple-icon.png, favicon.ico
  components/home/
    top-bar.tsx        family navbar (rantai.dev 1:1, LLMOps content)
    site-footer.tsx    family footer, footer-motion.tsx, social-icons.tsx
    footer-cta.tsx     LLMOps's own footer card
    smooth-scroll.tsx  Lenis
    hero.tsx           the run: Dataset → Fine-tune → Evaluate → Serve
    run-screens.tsx    the console screens the hero shows
    methods-section.tsx, retention-section.tsx, serve-section.tsx, faq-section.tsx
    shared.tsx         logo mark, Chrome window, console shell, small UI pieces
  lib/
    site.ts            links, contact address, product list, nav anchors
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
- Sample data in the mocks is neutral and made up: no client names, no real scores.
- No pricing, demo, hardware, offline or licence claims until they are confirmed.
- Contact: `contacts@rantai.dev`.
