import { CircleCheck, ChevronDown, FileText, Plug } from "lucide-react"

import type { Lang } from "@/lib/i18n"
import { AppBadge, AppBar, AppButton, AppCard, AppSegment, AppTitle, lossCurve, points } from "@/components/home/shared"

/*
 * The four screens of the hero's run, drawn from the real LLMOps console:
 *   Dataset      → Add dataset (file / paste / Hugging Face, review before saving)
 *   Fine-tune    → the job card with Log & loss (TrainingMonitor) and GPU meters
 *   Evals        → Retention: base vs fine-tune per benchmark, kept / DROPPED
 *   Deployments  → inference engines + LoRA adapters attached live
 * All data is neutral sample data.
 */

export const BASE_MODEL = "Qwen3-4B-Instruct"
export const ADAPTER = "support-faq"

/** The sample dataset: a support team's questions and its own answers (the visitor's data, so it follows the page's language). */
export const ROWS: Record<Lang, [string, string][]> = {
  en: [
    ["How do I reset my password?", "Open Settings → Security, then Reset password."],
    ["Can I change my delivery address?", "Yes, until the order ships. Open the order, then Edit address."],
    ["What is the refund window?", "30 days from delivery, for unused items."],
    ["Do you have a phone line?", "Not yet. Chat and email are answered every day."],
  ],
  id: [
    ["Bagaimana cara reset password?", "Buka Pengaturan → Keamanan, lalu Reset password."],
    ["Bisa ganti alamat pengiriman?", "Bisa, selama pesanan belum dikirim. Buka pesanan, lalu Ubah alamat."],
    ["Berapa lama batas refund?", "30 hari sejak barang diterima, untuk barang yang belum dipakai."],
    ["Ada layanan telepon?", "Belum ada. Chat dan email dibalas setiap hari."],
  ],
}

export const LOSS = lossCurve(60, 2.05, 0.71)
export const EVAL_LOSS = lossCurve(12, 2.15, 0.86, 0.03, 3)

export const RETENTION: [string, number, number, number][] = [
  ["arc_easy", 71.2, 71.0, 1.3],
  ["winogrande", 64.8, 65.3, 1.3],
  ["hellaswag", 52.4, 52.0, 0.5],
]

/** The loss chart: training solid in ink, eval dashed in amber, as the app draws it. */
export function LossChart({ draw, className, w = 600, h = 120 }: { draw: boolean; className?: string; w?: number; h?: number }) {
  const all = [...LOSS, ...EVAL_LOSS]
  const min = Math.min(...all)
  const max = Math.max(...all)
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className={className} aria-hidden="true">
      <polyline
        points={points(LOSS, w, h, min, max)}
        fill="none"
        stroke="var(--a-ink)"
        strokeWidth="1.6"
        vectorEffect="non-scaling-stroke"
        pathLength={1}
        strokeDasharray="1"
        style={{ strokeDashoffset: draw ? 0 : 1, transition: draw ? "stroke-dashoffset 4.2s linear" : "none" }}
      />
      <polyline
        points={points(EVAL_LOSS, w, h, min, max)}
        fill="none"
        stroke="var(--a-warn)"
        strokeWidth="1.6"
        strokeDasharray="4 4"
        vectorEffect="non-scaling-stroke"
        style={{ opacity: draw ? 1 : 0, transition: draw ? "opacity .6s 2.6s" : "none" }}
      />
    </svg>
  )
}

export function DatasetScreen({ lang }: { lang: Lang }) {
  return (
    <>
      <AppTitle title="Add dataset" sub="Check the rows before saving">
        <AppSegment items={["File", "Paste", "Hugging Face"]} active="File" />
      </AppTitle>
      <div className="flex items-center gap-2.5 rounded-[10px] bg-(--a-surface) px-3 py-2.5">
        <FileText className="size-[18px] shrink-0 text-(--a-soft)" />
        <div className="min-w-0 flex-1">
          <p className="font-medium">support-faq.jsonl</p>
          <p className="text-[11px] text-(--a-soft) tabular-nums">2,140 rows · 1.2 MB</p>
        </div>
        <AppBadge tone="ok">Valid</AppBadge>
      </div>
      <AppCard className="px-1.5 py-3">
        <table className="w-full border-collapse text-[12px]">
          <thead>
            <tr className="text-left text-[11px] text-(--a-faint)">
              <th className="px-2 pb-2 font-normal">prompt</th>
              <th className="px-2 pb-2 font-normal">answer</th>
            </tr>
          </thead>
          <tbody>
            {ROWS[lang].map(([p, a]) => (
              <tr key={p} className="border-t border-(--a-line) align-top">
                <td className="p-2">{p}</td>
                <td className="p-2 text-(--a-soft)">{a}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </AppCard>
      <div className="flex items-center justify-end gap-2.5">
        <span className="text-[11px] text-(--a-soft)">Saved to the workspace</span>
        <AppButton>Save dataset</AppButton>
      </div>
    </>
  )
}

export function FinetuneScreen({ k, draw }: { k: number; draw: boolean }) {
  const pct = Math.round(41 + 27 * k)
  const li = Math.round(k * (LOSS.length - 1))
  const loss = LOSS[li]
  const evalLoss = k > 0.6 ? EVAL_LOSS[Math.round(k * (EVAL_LOSS.length - 1))] : null
  const epoch = 0.41 + k * 0.27
  return (
    <>
      <AppTitle title="Fine-tune" sub="Run history">
        <AppButton>New fine-tune</AppButton>
      </AppTitle>
      <AppCard>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-semibold">{ADAPTER}-lora</span>
            <AppBadge tone="info">RUNNING</AppBadge>
          </div>
          <span className="text-[11px] text-(--a-soft) tabular-nums">{pct}%</span>
        </div>
        <p className="mt-1 text-[11px] text-(--a-soft)">{BASE_MODEL} · SFT · LoRA r16 · 1 epoch · lr 2e-4</p>
        <AppBar value={pct} className="mt-2.5" />
        <div className="mt-3 border-t border-(--a-line) pt-2.5">
          <div className="flex items-center justify-between gap-2 text-[12px]">
            <span className="font-medium text-(--a-soft) tabular-nums">
              Log &amp; loss · loss {loss.toFixed(3)}
              {evalLoss !== null && ` · eval ${evalLoss.toFixed(3)}`}
            </span>
            <span className="flex gap-3.5 text-[11px]">
              <span>━ Training</span>
              <span className="text-(--a-warn)">┄ Eval</span>
            </span>
          </div>
          <LossChart draw={draw} className="mt-2 h-[120px] w-full overflow-visible" />
          <div className="mt-3 grid grid-cols-3 gap-3">
            {[
              ["GPU 0 · util", 91],
              ["Memory", 58],
              ["Temp", 47],
            ].map(([l, v]) => (
              <div key={l}>
                <p className="text-[11px] text-(--a-soft)">{l}</p>
                <AppBar value={v as number} className="mt-1.5" />
              </div>
            ))}
          </div>
          <pre className="mt-3 overflow-hidden rounded-lg bg-(--a-surface) px-2.5 py-2 font-mono text-[11px] leading-[1.6] whitespace-pre text-(--a-soft)">
            {`{'loss': ${LOSS[Math.max(0, li - 1)].toFixed(4)}, 'grad_norm': 0.${38 + (li % 7)}, 'learning_rate': ${(0.0002 * (1 - k * 0.4)).toFixed(6)}, 'epoch': ${(epoch - 0.01).toFixed(2)}}\n{'loss': ${loss.toFixed(4)}, 'grad_norm': 0.${36 + (li % 5)}, 'learning_rate': ${(0.000196 * (1 - k * 0.4)).toFixed(6)}, 'epoch': ${epoch.toFixed(2)}}`}
          </pre>
        </div>
      </AppCard>
    </>
  )
}

export function EvalScreen() {
  return (
    <>
      <AppTitle title="Evals" sub="Retention · did the fine-tune keep what the base knew?">
        <AppSegment items={["Single run", "Retention", "Compare"]} active="Retention" />
      </AppTitle>
      <AppCard>
        <div className="mb-2.5 flex items-center justify-between">
          <span className="text-[11px] text-(--a-soft)">Fine-tune model</span>
          <AppButton outline>
            {ADAPTER}-lora <ChevronDown className="size-3.5" />
          </AppButton>
        </div>
        <table className="w-full border-collapse text-[12px] tabular-nums">
          <thead>
            <tr className="text-left text-[11px] text-(--a-faint)">
              <th className="px-2 pb-2 font-normal">Benchmark</th>
              <th className="px-2 pb-2 font-normal">Base</th>
              <th className="px-2 pb-2 font-normal">Fine-tune</th>
              <th className="px-2 pb-2" />
            </tr>
          </thead>
          <tbody>
            {RETENTION.map(([b, x, y, se]) => (
              <tr key={b} className="border-t border-(--a-line)">
                <td className="p-2">{b}</td>
                <td className="p-2 text-(--a-soft)">
                  {x.toFixed(1)}% <span className="text-(--a-faint)">±{se}</span>
                </td>
                <td className="p-2">
                  {y.toFixed(1)}% <span className="text-(--a-faint)">±{se}</span>
                </td>
                <td className="p-2 text-right text-[11px] font-semibold text-(--a-ok)">kept</td>
              </tr>
            ))}
          </tbody>
        </table>
      </AppCard>
      <div className="flex items-center gap-2 rounded-xl bg-(--a-ok-pale) px-3.5 py-3 font-medium text-(--a-ok)">
        <CircleCheck className="size-4" />
        Base capability retained
      </div>
    </>
  )
}

export function ServeScreen() {
  return (
    <>
      <AppTitle title="Deployments" sub="Inference engines" />
      <div className="grid grid-cols-3 gap-2.5">
        {(
          [
            ["vLLM", "Active", "ok", "http://vllm:8000/v1"],
            ["SGLang", "Active", "ok", "http://sglang:30000/v1"],
            ["Ollama", "Not configured", "mute", "OLLAMA_BASE_URL"],
          ] as const
        ).map(([n, s, t, e]) => (
          <AppCard key={n} className="p-3">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="font-semibold">{n}</span>
              <AppBadge tone={t}>{s}</AppBadge>
            </div>
            <p className="mt-1.5 truncate font-mono text-[10.5px] text-(--a-faint)">{e}</p>
          </AppCard>
        ))}
      </div>
      <AppCard>
        <div className="mb-1.5 flex items-center justify-between">
          <span className="font-semibold">LoRA adapters · vLLM</span>
          <span className="text-[11px] text-(--a-soft)">{BASE_MODEL}</span>
        </div>
        {[
          ["base", "served"],
          ["contracts-summary", "detach"],
          [ADAPTER, "new"],
        ].map(([n, s], i) => (
          <div key={n} className={`flex items-center justify-between py-2 ${i ? "border-t border-(--a-line)" : ""} ${s === "new" ? "ll-new-row" : ""}`}>
            <span className="flex items-center gap-2 font-medium">
              <Plug className="size-3.5 text-(--a-soft)" />
              <span className="font-mono text-[12px]">{n}</span>
              {s === "new" && <AppBadge tone="ok">attached</AppBadge>}
            </span>
            {s === "served" ? <span className="text-[11px] text-(--a-soft)">served</span> : <AppButton outline>Detach</AppButton>}
          </div>
        ))}
      </AppCard>
      <p className="text-[11px] text-(--a-soft)">
        Apps choose an adapter with the <span className="font-mono">model</span> field. No redeploy.
      </p>
    </>
  )
}

/* ---------- the phone versions: one compact card per step ---------- */

export function DatasetMini({ lang }: { lang: Lang }) {
  return (
    <div>
      <p className="flex items-center gap-2 font-medium">
        support-faq.jsonl <AppBadge tone="ok">Valid</AppBadge>
      </p>
      {ROWS[lang].slice(0, 2).map(([p, a]) => (
        <div key={p} className="mt-2 border-t border-(--a-line) pt-2">
          <p>{p}</p>
          <p className="text-(--a-soft)">{a}</p>
        </div>
      ))}
    </div>
  )
}

export function FinetuneMini({ draw }: { draw: boolean }) {
  return (
    <div>
      <p className="flex items-center justify-between gap-2">
        <span className="font-semibold">{ADAPTER}-lora</span>
        <AppBadge tone="info">RUNNING</AppBadge>
      </p>
      <LossChart draw={draw} w={300} h={70} className="mt-2 h-[70px] w-full overflow-visible" />
      <p className="mt-1 flex gap-3.5 text-[11px]">
        <span>━ Training</span>
        <span className="text-(--a-warn)">┄ Eval</span>
      </p>
    </div>
  )
}

export function EvalMini() {
  return (
    <div className="tabular-nums">
      {RETENTION.map(([b, x, y], i) => (
        <p key={b} className={`flex justify-between gap-2 py-1.5 ${i ? "border-t border-(--a-line)" : ""}`}>
          <span>{b}</span>
          <span className="text-(--a-soft)">
            {x.toFixed(1)} → <span className="font-medium text-(--a-ink)">{y.toFixed(1)}</span>{" "}
            <span className="text-[11px] font-semibold text-(--a-ok)">kept</span>
          </span>
        </p>
      ))}
    </div>
  )
}

export function ServeMini() {
  return (
    <div>
      {["base", "contracts-summary", ADAPTER].map((n, i) => (
        <p key={n} className={`flex items-center justify-between py-1.5 ${i ? "border-t border-(--a-line)" : ""}`}>
          <span className="font-mono text-[12px]">{n}</span>
          {i === 2 ? <AppBadge tone="ok">attached</AppBadge> : <span className="text-[11px] text-(--a-soft)">served</span>}
        </p>
      ))}
    </div>
  )
}
