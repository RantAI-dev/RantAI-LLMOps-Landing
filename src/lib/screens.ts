/**
 * Product screenshots from the public demo build (sample data only), made by
 * `scripts/capture-screens.mjs` and `scripts/optimize-screens.mjs`: 1440 x 900
 * CSS px at 2x, light theme (two dark variants). `w`/`h` are the file's own
 * pixel size, so the browser reserves the right space before it loads.
 */
export type Screen = { src: string; w: number; h: number }

const full = (name: string): Screen => ({ src: `/screens/${name}.webp`, w: 2880, h: 1800 })

export const SCREENS = {
  finetuneLive: full("finetune-live"),
  finetuneLiveDark: full("finetune-live-dark"),
  finetuneMethods: { src: "/screens/finetune-methods.webp", w: 1536, h: 952 } as Screen,
  evalsAsr: full("evals-asr-compare"),
  evalsBenchmarks: full("evals-benchmarks"),
  playgroundSpeech: full("playground-speech"),
  deployAdapters: full("deploy-adapters"),
  deployEngines: full("deploy-engines"),
  deploySpeech: full("deploy-speech"),
  deployEdge: full("deploy-edge"),
  deployAccess: full("deploy-access"),
  monitoring: full("monitoring"),
  dashboard: full("dashboard"),
  dashboardDark: full("dashboard-dark"),
} as const
