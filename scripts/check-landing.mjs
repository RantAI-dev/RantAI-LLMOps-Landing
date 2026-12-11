/**
 * Acceptance check for the landing page, in a real browser, at 1440x900 and
 * 390x844: no horizontal scroll, every image loaded, no failed asset
 * response, no page error, and every link to the demo points at DEMO_URL.
 * Full-page screenshots go to $OUT.
 *
 *   node scripts/check-landing.mjs http://localhost:3005 [/id]
 */
import { chromium } from "playwright"
import { mkdirSync } from "node:fs"

const base = (process.argv[2] ?? "http://localhost:3005").replace(/\/+$/, "")
const paths = process.argv.slice(3).length ? process.argv.slice(3) : ["/", "/id"]
const OUT = process.env.OUT ?? "./landing-check"
mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch()
let failed = 0
for (const [name, viewport] of [
  ["1440", { width: 1440, height: 900 }],
  ["390", { width: 390, height: 844 }],
]) {
  for (const path of paths) {
    const ctx = await browser.newContext({ viewport, reducedMotion: "reduce" })
    const page = await ctx.newPage()
    const problems = []
    page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`))
    page.on("response", (r) => {
      if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`)
    })
    await page.goto(base + path, { waitUntil: "networkidle" })
    // Lazy images load on scroll: walk the page once.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y)
        await new Promise((r) => setTimeout(r, 120))
      }
      window.scrollTo(0, 0)
    })
    await page.waitForLoadState("networkidle")
    const r = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      broken: [...document.images].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.currentSrc || i.src),
      noAlt: [...document.images].filter((i) => i.alt === null).length,
      demo: [...document.querySelectorAll("a[href*='demo']")].map((a) => a.href),
    }))
    const badDemo = r.demo.filter((h) => h !== "https://demo.llmops.rantai.dev/")
    if (r.overflow > 0) problems.push(`horizontal overflow ${r.overflow}px`)
    if (r.broken.length) problems.push(`broken images: ${r.broken.join(", ")}`)
    if (badDemo.length) problems.push(`demo links off target: ${badDemo.join(", ")}`)
    await page.screenshot({ path: `${OUT}/${name}${path === "/" ? "-en" : path.replace(/\//g, "-")}.png`, fullPage: true })
    console.log(problems.length ? "FAIL" : "ok  ", name, path, `(${r.demo.length} demo links)`, ...problems)
    failed += problems.length
    await ctx.close()
  }
}
await browser.close()
process.exit(failed ? 1 : 0)
