/**
 * Turns the PNG originals from capture-screens.mjs into the webp files under
 * public/screens/ (quality 82, full 2x size) and prints their size and
 * dimensions for src/lib/screens.ts. Uses `sharp`, which Next installs.
 *
 *   SRC=/tmp/screens node scripts/optimize-screens.mjs
 */
import sharp from "sharp"
import { readdirSync, mkdirSync, statSync } from "node:fs"

const SRC = process.env.SRC ?? "./screens-png"
const DEST = "public/screens"
mkdirSync(DEST, { recursive: true })

for (const f of readdirSync(SRC).filter((x) => x.endsWith(".png")).sort()) {
  const name = f.replace(/\.png$/, "")
  const out = `${DEST}/${name}.webp`
  const info = await sharp(`${SRC}/${f}`).webp({ quality: 82, effort: 6 }).toFile(out)
  console.log(name.padEnd(22), `${info.width}x${info.height}`, `${Math.round(statSync(out).size / 1024)} KB`)
}
