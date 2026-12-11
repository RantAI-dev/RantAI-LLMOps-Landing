import { ArrowUpRight, Mail } from "lucide-react"

import { CONTACT_EMAIL, DEMO_URL, LINKS, NAV_ANCHORS, RANTAI_PRODUCTS, SOCIAL_LINKS } from "@/lib/site"
import type { Lang } from "@/lib/i18n"
import { LlmopsMark } from "@/components/home/shared"
import { SocialIcon } from "@/components/home/social-icons"
import { FooterCta } from "@/components/home/footer-cta"
import { BackToTop, FooterReveal, FooterWordmark } from "@/components/home/footer-motion"

/**
 * S8 — the family footer: rantai-page `components/layout/footer.tsx`,
 * 1:1 in markup, spacing, type and motion, straight on the page's own
 * background as on rantai.dev (no band of another colour), with LLMOps's
 * colours by role (foreground → fg, muted → muted, border → fg at 10 %)
 * and LLMOps's content. The call to action above it is LLMOps's own.
 * Capped at 1440 px like the navbar.
 */

type FooterLink = { label: string; href: string; external?: boolean; logo?: React.ReactNode; current?: boolean }

const linkUnderline =
  "bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-[position:0_100%] bg-no-repeat pb-0.5 transition-[background-size,color] duration-300 hover:bg-[length:100%_1px] motion-reduce:transition-none"

const COPY = {
  en: {
    product: "Product",
    demo: "Live demo",
    connect: "Connect",
    products: "RantAI products",
    contact: "Contact",
    thisSite: "This site",
    blurb: "Train, check and run your own AI models on your own GPU server. Made by RantAI.",
    top: "RantAI LLMOps, back to the top",
    nav: "Footer",
  },
  id: {
    product: "Produk",
    demo: "Demo langsung",
    connect: "Terhubung",
    products: "Produk RantAI",
    contact: "Kontak",
    thisSite: "Situs ini",
    blurb: "Latih, periksa, dan jalankan model AI Anda sendiri di server GPU Anda. Dibuat oleh RantAI.",
    top: "RantAI LLMOps, kembali ke atas",
    nav: "Footer",
  },
}

function columns(lang: Lang): { title: string; links: FooterLink[] }[] {
  const t = COPY[lang]
  return [
    {
      title: t.product,
      links: [...NAV_ANCHORS.map((a) => ({ label: a.label[lang], href: a.href })), { label: t.demo, href: DEMO_URL, external: true }],
    },
    {
      title: t.connect,
      links: [
        { label: t.contact, href: LINKS.talk },
        { label: "GitHub", href: LINKS.github, external: true },
      ],
    },
    {
      title: t.products,
      links: [
        ...RANTAI_PRODUCTS.map((p) =>
          p.href
            ? {
                label: p.label,
                href: p.href,
                external: true,
                // eslint-disable-next-line @next/next/no-img-element -- a static SVG mark
                logo: <img src={p.logo} alt="" width={Math.round(14 * p.ratio)} height={14} loading="lazy" decoding="async" className="h-3.5 w-auto max-w-5 shrink-0" />,
              }
            : { label: p.label, href: "#top", current: true, logo: <LlmopsMark className="h-3.5 w-auto max-w-5 shrink-0" /> }
        ),
        {
          label: "rantai.dev",
          href: LINKS.rantai,
          external: true,
          // eslint-disable-next-line @next/next/no-img-element -- a static mark
          logo: <img src="/logo/rantai.png" alt="" width={14} height={14} loading="lazy" decoding="async" className="h-3.5 w-auto max-w-5 shrink-0" />,
        },
      ],
    },
  ]
}

const socials = [
  ...SOCIAL_LINKS.map((s) => ({ label: s.label, href: s.href, icon: <SocialIcon id={s.id} size={16} />, external: true })),
  { label: `Email ${CONTACT_EMAIL}`, href: LINKS.email, icon: <Mail aria-hidden="true" className="size-[17px]" />, external: false },
]

export function SiteFooter({ lang }: { lang: Lang }) {
  const t = COPY[lang]
  return (
    <footer className="mx-auto mt-28 flex w-full max-w-[1440px] scroll-mt-20 lg:mt-36 flex-col gap-3 px-3 pb-3 sm:gap-4 sm:px-4 sm:pb-4">
      <FooterReveal />
      <FooterCta lang={lang} />

      <div className="relative overflow-hidden px-6 pt-14 sm:px-10 lg:px-16 lg:pt-20">
        <div className="grid gap-12 xl:grid-cols-[minmax(0,1fr)_auto] xl:gap-20">
          <div data-reveal className="max-w-sm">
            <a href="#top" aria-label={t.top} className="inline-flex items-center gap-2.5 text-fg transition-opacity hover:opacity-75">
              <LlmopsMark className="h-7 w-auto" />
              <span className="text-[19px] font-semibold tracking-[-0.03em]">RantAI LLMOps</span>
            </a>
            <p className="mt-4 text-sm leading-relaxed text-muted">{t.blurb}</p>
            <ul className="mt-5 -ml-2 flex items-center gap-1">
              {socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    aria-label={s.label}
                    {...(s.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="grid size-9 place-items-center rounded-full text-fg/55 transition-colors hover:bg-fg/5 hover:text-fg"
                  >
                    {s.icon}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <nav aria-label={t.nav} className="grid gap-y-9 sm:grid-cols-3 sm:gap-x-10 sm:gap-y-10 lg:gap-x-16">
            {columns(lang).map((column, i) => (
              <div key={column.title} data-reveal style={{ "--i": i + 1 } as React.CSSProperties}>
                <p className="text-sm font-medium text-fg">{column.title}</p>
                <ul className="mt-2 sm:mt-4 sm:space-y-3">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        aria-current={link.current ? "page" : undefined}
                        {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        className={`group inline-flex items-center gap-1 text-sm text-muted transition-colors hover:text-fg max-sm:min-h-10 max-sm:bg-none max-sm:text-[15px] ${linkUnderline}`}
                      >
                        {link.logo && <span className="mr-1 inline-flex w-5 shrink-0 justify-center">{link.logo}</span>}
                        {link.label}
                        {link.current && <span className="ml-1 rounded-full bg-accent-pale px-2 py-0.5 text-[11px] leading-4 font-medium text-accent-ink max-sm:text-[12px]">{t.thisSite}</span>}
                        {link.external && (
                          <ArrowUpRight
                            aria-hidden="true"
                            className="size-3.5 opacity-50 transition-[translate,opacity] duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100 motion-reduce:transition-none"
                          />
                        )}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-fg/10 pt-6 text-sm text-muted sm:mt-16 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <p>
            © {new Date().getFullYear()} RantAI
          </p>
          <div className="flex items-center justify-between gap-x-6 sm:justify-start">
            <a href={LINKS.email} className={`hover:text-fg max-sm:inline-flex max-sm:min-h-10 max-sm:items-center max-sm:bg-none ${linkUnderline}`}>
              {CONTACT_EMAIL}
            </a>
            <BackToTop lang={lang} />
          </div>
        </div>

        <FooterWordmark text="LLMOps" className="mt-4 mb-[-0.2em] text-[clamp(6rem,24vw,22rem)] leading-[0.85] font-semibold tracking-[-0.06em]" />
      </div>
    </footer>
  )
}
