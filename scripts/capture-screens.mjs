/**
 * Captures the product screens used on the landing page from the public demo
 * build (sample data only): 1440x900, device scale factor 2, light theme.
 *
 *   DEMO_URL=https://rant-ai-llm-ops.vercel.app OUT=/tmp/screens node scripts/capture-screens.mjs [name ...]
 *
 * PNG originals go to $OUT (kept outside the repo); `optimize-screens.mjs`
 * turns them into the webp files under public/screens/.
 */
import { chromium } from "playwright"
import { mkdirSync } from "node:fs"

const BASE = (process.env.DEMO_URL ?? "https://rant-ai-llm-ops.vercel.app").replace(/\/+$/, "")
const PASSWORD = process.env.DEMO_PASSWORD ?? "rantai-admin" // public demo password, shown on the login page
const OUT = process.env.OUT ?? "./screens-png"
const only = process.argv.slice(2)
mkdirSync(OUT, { recursive: true })

// No toasts, no text caret, no scrollbars in a product shot.
const CLEAN = `
  [data-sonner-toaster], [data-sonner-toast], [role="status"][aria-live], .toaster { display: none !important }
  * { caret-color: transparent !important; scrollbar-width: none !important }
  *::-webkit-scrollbar { display: none !important }
`

const browser = await chromium.launch()

async function session(dark) {
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
    colorScheme: dark ? "dark" : "light",
    reducedMotion: "reduce",
  })
  if (dark) await ctx.addInitScript(() => localStorage.setItem("theme", "dark"))
  const page = await ctx.newPage()
  await page.goto(`${BASE}/login`, { waitUntil: "networkidle" })
  await page.locator("input").first().fill(PASSWORD)
  await page.click("button[type=submit]")
  await page.waitForURL(/dashboard/)
  return { ctx, page }
}

const settle = async (page, ms = 1600) => {
  await page.waitForLoadState("networkidle").catch(() => {})
  await page.addStyleTag({ content: CLEAN })
  await page.waitForTimeout(ms)
}
const go = async (page, url) => {
  await page.goto(BASE + url, { waitUntil: "networkidle" })
  await settle(page)
}
const scrollMainTo = async (page, text) => {
  await page.getByText(text, { exact: false }).first().evaluate((el) => el.scrollIntoView({ block: "start" }))
  await page.waitForTimeout(500)
}

/**
 * name -> { dark?, run(page) }. Every shot is the whole app window; `clip`
 * (CSS px) crops to one panel instead.
 */
const SHOTS = {
  dashboard: { run: (p) => go(p, "/dashboard") },
  "dashboard-dark": { dark: true, run: (p) => go(p, "/dashboard") },
  "finetune-methods": {
    run: (p) => go(p, "/finetune"),
    clip: async (p) => (await p.getByText("Training method").first().locator("xpath=ancestor::div[contains(@class,'rounded')][1]").boundingBox()),
  },
  "finetune-live": {
    run: async (p) => {
      await go(p, "/finetune")
      await scrollMainTo(p, "Training jobs")
      await p.waitForTimeout(600)
    },
  },
  "finetune-live-dark": {
    dark: true,
    run: async (p) => {
      await go(p, "/finetune")
      await scrollMainTo(p, "Training jobs")
      await p.waitForTimeout(600)
    },
  },
  "evals-benchmarks": { run: (p) => go(p, "/evals") },
  "evals-asr-compare": { run: (p) => go(p, "/evals?tab=advanced&adv=asr") },
  "playground-speech": {
    run: async (p) => {
      await go(p, "/playground?tab=speech")
      await p.getByText("Try a sample clip").click()
      await p.waitForTimeout(2500)
      await settle(p, 500)
    },
  },
  "deploy-engines": { run: (p) => go(p, "/deploy") },
  "deploy-adapters": { run: (p) => go(p, "/deploy?tab=adapters") },
  "deploy-speech": { run: (p) => go(p, "/deploy?tab=speech") },
  "deploy-edge": { run: (p) => go(p, "/deploy?tab=edge") },
  "deploy-access": { run: (p) => go(p, "/deploy?tab=access") },
  monitoring: { run: (p) => go(p, "/monitoring") },
}

const sessions = {}
for (const [name, shot] of Object.entries(SHOTS)) {
  if (only.length && !only.includes(name)) continue
  const key = shot.dark ? "dark" : "light"
  sessions[key] ??= await session(!!shot.dark)
  const { page } = sessions[key]
  try {
    await shot.run(page)
    // Internal names must never reach a public screenshot.
    const text = await page.locator("body").innerText()
    const bad = text.match(/buku-korpus|\bamal\b|\bugm\b|98\.0%|testimonial/i)
    if (bad) throw new Error(`forbidden text on screen: ${bad[0]}`)
    const clip = shot.clip ? await shot.clip(page) : undefined
    await page.screenshot({ path: `${OUT}/${name}.png`, ...(clip ? { clip } : {}) })
    console.log("ok  ", name)
  } catch (e) {
    console.log("FAIL", name, String(e).split("\n")[0])
  }
}
await browser.close()
