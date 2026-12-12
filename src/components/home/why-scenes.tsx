"use client"

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { ArrowRight, Cloud, KeyRound, Lock, RefreshCw } from "lucide-react"

import { cn } from "@/lib/utils"
import { num, type Lang } from "@/lib/i18n"

/*
 * The three moments of the Why section (why-section.tsx), each drawn twice:
 * once for a cloud AI service, once for your own model. A scene runs on its
 * own clock while `play` is on, starts over when `token` changes, and shows
 * its end state when `still` (reduced motion). Frames are written straight
 * to the DOM, so a playing scene never re-renders React.
 *
 * Claims stay within what is true of any hosted service: your data is sent
 * to the provider's servers, and the provider can change or retire a model.
 * No prices, currencies or provider policies.
 */

export type SceneProps = { lang: Lang; own: boolean; play: boolean; token: number; still: boolean }

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const easeIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/**
 * Runs `render(t)` every frame while `play`; `t` is the time played since
 * the last `token`. `render` also runs after every React render, at the
 * current `t`, so a resize or a language switch redraws in place.
 */
function useClock(play: boolean, token: number, render: (t: number) => void) {
  const fn = useRef(render)
  const t = useRef(0)
  useLayoutEffect(() => {
    fn.current = render
    fn.current(t.current)
  })
  useLayoutEffect(() => {
    t.current = 0
    fn.current(0)
  }, [token])
  useEffect(() => {
    if (!play) return
    let last = performance.now()
    let raf = 0
    const tick = (now: number) => {
      t.current += Math.min(64, now - last)
      last = now
      fn.current(t.current)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [play])
}

/** Width and height of an element, kept up to date. */
function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [size, setSize] = useState<{ W: number; H: number } | null>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => setSize((s) => (s && s.W === el.clientWidth && s.H === el.clientHeight ? s : { W: el.clientWidth, H: el.clientHeight }))
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, size] as const
}

/* Lucide paths, for icons drawn inside an SVG scene. */
const ICO = {
  file: ["M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z", "M14 3v5h5"],
  lock: ["M6 11h12a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2Z", "M8 11V7a4 4 0 0 1 8 0v4"],
  cloud: ["M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"],
}

function SvgIcon({ d, x, y, s, color }: { d: string[]; x: number; y: number; s: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s / 24})`} fill="none" stroke={color} strokeWidth={(1.7 * 24) / s} strokeLinecap="round" strokeLinejoin="round">
      {d.map((p) => (
        <path key={p} d={p} />
      ))}
    </g>
  )
}

/** A three-unit server; its lights glow while it works (`data-hit` on the group, or one light at a time). */
function Rack({ x, y, w, rackRef, ledRef }: { x: number; y: number; w: number; rackRef?: React.Ref<SVGGElement>; ledRef?: (i: number, el: SVGCircleElement | null) => void }) {
  const u = w * 0.34
  const g = w * 0.07
  return (
    <g
      ref={rackRef}
      transform={`translate(${x} ${y})`}
    >
      {[0, 1, 2].map((i) => {
        const yy = i * (u + g)
        return (
          <g key={i}>
            <rect y={yy} width={w} height={u} rx={u * 0.3} fill="#17142a" />
            <circle
              ref={(el) => ledRef?.(i, el)}
              cx={w * 0.18}
              cy={yy + u / 2}
              r={u * 0.13}
              className="fill-[#625d78] transition-[fill] duration-200 in-data-[hit]:fill-[#8f7bff] data-[hit]:fill-[#8f7bff]"
            />
            <path d={`M${w * 0.36} ${yy + u / 2}h${w * 0.48}`} stroke="#3a3550" strokeWidth={3} strokeLinecap="round" />
          </g>
        )
      })}
    </g>
  )
}
const rackHeight = (w: number) => w * 0.34 * 3 + w * 0.07 * 2

/* ---------- 1 · Your data: one file; one copy leaves the company, the other stays ---------- */

type Pt = { x: number; y: number }
const bez = (p: Pt[], t: number): Pt => {
  const m = 1 - t
  return {
    x: m * m * m * p[0].x + 3 * m * m * t * p[1].x + 3 * m * t * t * p[2].x + t * t * t * p[3].x,
    y: m * m * m * p[0].y + 3 * m * m * t * p[1].y + 3 * m * t * t * p[2].y + t * t * t * p[3].y,
  }
}
function cloudPath(cx: number, cy: number, k: number) {
  const p = (x: number, y: number) => `${cx + x * k} ${cy + y * k}`
  return `M${p(-46, 30)} C${p(-74, 30)} ${p(-74, -6)} ${p(-50, -10)} C${p(-50, -42)} ${p(-10, -50)} ${p(2, -28)} C${p(14, -46)} ${p(50, -40)} ${p(48, -14)} C${p(76, -12)} ${p(76, 30)} ${p(48, 30)} Z`
}

const FILE_COPY = {
  en: { outside: "Outside", inside: "Your company", file: "customer-chats.csv", fileShort: "chats.csv", rows: "sample file", insideShort: "Inside", leave: "Leaves your company", leaveShort: "Leaves", stay: "Never leaves", stayShort: "Stays" },
  id: { outside: "Di luar", inside: "Perusahaan Anda", file: "chat-pelanggan.csv", fileShort: "chat.csv", rows: "file contoh", insideShort: "Di dalam", leave: "Keluar dari perusahaan Anda", leaveShort: "Keluar", stay: "Tidak pernah keluar", stayShort: "Tetap" },
}

const FILE_CYC = 3200
const FILE_TRIP = 1700

export function FileScene({ lang, own, play, token, still }: SceneProps) {
  const c = FILE_COPY[lang]
  const [box, size] = useSize<HTMLDivElement>()
  const chip = useRef<SVGGElement>(null)
  const wall = useRef<SVGLineElement>(null)
  const rack = useRef<SVGGElement>(null)
  const ring = useRef<SVGCircleElement>(null)
  const lock = useRef<SVGCircleElement>(null)
  const tag = useRef<HTMLSpanElement>(null)

  const g = useMemo(() => {
    if (!size) return null
    const { W, H } = size
    const sm = W < 320 || H < 240
    const wallY = Math.round(H * (sm ? 0.36 : 0.4))
    const fw = sm ? 96 : Math.min(236, Math.round(W * 0.42))
    const fh = sm ? 44 : 72
    const fy = H - fh - (sm ? 18 : 24)
    const rw = sm ? 34 : 84
    const rh = rackHeight(rw)
    const rx = W - rw - (sm ? (own ? 4 : 20) : own ? 30 : Math.min(100, Math.round(W * 0.14)))
    const ry = own ? fy + fh / 2 - rh / 2 : Math.max(6, wallY - rh - (sm ? 22 : 40))
    const P0 = { x: fw + 4, y: fy + fh / 2 }
    const P3 = { x: rx - 6, y: ry + rh / 2 }
    const P = [P0, { x: P0.x + (P3.x - P0.x) * 0.45, y: P0.y }, { x: P0.x + (P3.x - P0.x) * 0.55, y: P3.y }, P3]
    let tCross = 2
    if (!own)
      for (let i = 0; i <= 200; i++)
        if (bez(P, i / 200).y <= wallY) {
          tCross = i / 200
          break
        }
    // When, in the trip, the eased position passes the wall
    let lo = 0
    let hi = 1
    for (let i = 0; i < 20; i++) {
      const m = (lo + hi) / 2
      if (easeIO(m) < tCross) lo = m
      else hi = m
    }
    return { W, H, sm, wallY, fw, fh, fy, rw, rh, rx, ry, P, tCross, crossAt: lo * FILE_TRIP, lockR: sm ? 10 : 16 }
  }, [size, own])

  // The cloud's tag sits just past where the path crosses the wall, inside the scene.
  useLayoutEffect(() => {
    const el = tag.current
    if (!el || !g) return
    if (own) {
      el.style.left = ""
      el.style.right = g.sm ? "0px" : `${g.rw + 46}px`
      el.style.top = `${g.sm ? g.ry - 34 : g.ry + g.rh / 2 - 48}px`
    } else {
      const at = bez(g.P, g.tCross)
      el.style.left = `${Math.max(0, Math.min(at.x + 14, g.W - el.offsetWidth))}px`
      el.style.top = `${g.wallY + 10}px`
    }
  }, [g, own, lang])

  useClock(play && !still, token, (time) => {
    if (!g || !chip.current) return
    const t = still ? FILE_TRIP + 400 : time
    const ph = t % FILE_CYC
    const q = clamp(ph / FILE_TRIP)
    const e = easeIO(q)
    const p = bez(g.P, e)
    const op = ph < FILE_TRIP ? (q < 0.08 ? q / 0.08 : q > 0.9 ? (1 - q) / 0.1 : 1) : 0
    chip.current.setAttribute("opacity", String(op))
    chip.current.setAttribute("transform", `translate(${p.x} ${p.y}) scale(${q > 0.9 ? 1 - (q - 0.9) * 3 : 1})`)
    const arrived = ph >= FILE_TRIP
    rack.current?.toggleAttribute("data-hit", arrived && ph < FILE_TRIP + 500)
    if (own) {
      tag.current?.toggleAttribute("data-on", arrived)
      lock.current?.setAttribute("r", String(g.lockR * (arrived && ph < FILE_TRIP + 300 ? 1.18 : 1)))
    } else {
      const crossed = e >= g.tCross
      const since = crossed ? ph - g.crossAt : -1
      wall.current?.toggleAttribute("data-hot", still || (crossed && since < 500))
      tag.current?.toggleAttribute("data-on", still || (crossed && since < 1500))
      const at = bez(g.P, g.tCross)
      if (!still && crossed && since < 600) {
        const k = since / 600
        ring.current?.setAttribute("cx", String(at.x))
        ring.current?.setAttribute("r", String(4 + k * 22))
        ring.current?.setAttribute("opacity", String(1 - k))
      } else ring.current?.setAttribute("opacity", "0")
    }
  })

  const Tag = own ? Lock : ArrowRight
  return (
    <div ref={box} className="absolute inset-0">
      {g && (
        <svg aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
          {!own && <path d={cloudPath(g.rx + g.rw / 2, g.ry + g.rh / 2 + (g.sm ? 0 : 6), g.sm ? 0.55 : 1.75)} fill="#e9e6f3" />}
          <line
            ref={wall}
            x1={0}
            x2={g.W}
            y1={g.wallY}
            y2={g.wallY}
            strokeWidth={2}
            strokeDasharray="6 6"
            className="stroke-line transition-[stroke] duration-200 data-[hot]:stroke-wait"
          />
          <text x={0} y={g.wallY - 10} className={cn("fill-faint", g.sm ? "text-[11px]" : "text-[13.5px]")}>
            {c.outside}
          </text>
          <text x={0} y={g.wallY + (g.sm ? 18 : 22)} className={cn("fill-muted font-medium", g.sm ? "text-[11px]" : "text-[13.5px]")}>
            {g.sm ? c.insideShort : c.inside}
          </text>
          <path
            d={`M${g.P[0].x} ${g.P[0].y} C${g.P[1].x} ${g.P[1].y} ${g.P[2].x} ${g.P[2].y} ${g.P[3].x} ${g.P[3].y}`}
            fill="none"
            stroke="rgb(13 11 24 / .14)"
            strokeWidth={2}
            strokeDasharray="2 6"
            strokeLinecap="round"
          />
          <rect x={0} y={g.fy} width={g.fw} height={g.fh} rx={g.sm ? 10 : 12} fill="#fff" style={{ filter: "drop-shadow(0 10px 18px rgb(30 20 80 / .12))" }} />
          <SvgIcon d={ICO.file} x={g.sm ? 9 : 16} y={g.fy + g.fh / 2 - (g.sm ? 8 : 12)} s={g.sm ? 16 : 24} color="#3a2896" />
          <text x={g.sm ? 30 : 52} y={g.fy + g.fh / 2 - (g.sm ? 3 : 4)} className={cn("fill-fg font-semibold", g.sm ? "text-[11.5px]" : "text-[16px]")}>
            {g.fw < 220 ? c.fileShort : c.file}
          </text>
          <text x={g.sm ? 30 : 52} y={g.fy + g.fh / 2 + (g.sm ? 12 : 17)} className={cn("fill-muted", g.sm ? "text-[10.5px]" : "text-[13.5px]")}>
            {c.rows}
          </text>
          <Rack x={g.rx} y={g.ry} w={g.rw} rackRef={rack} />
          {own ? (
            <g>
              <circle ref={lock} cx={g.rx + g.rw} cy={g.ry} r={g.lockR} className="fill-accent" style={{ transition: "r 250ms var(--ease-out-soft)" }} />
              <SvgIcon d={ICO.lock} x={g.rx + g.rw - (g.sm ? 6 : 9)} y={g.ry - (g.sm ? 6 : 9)} s={g.sm ? 12 : 18} color="#fff" />
            </g>
          ) : (
            <g>
              <circle cx={g.rx + g.rw} cy={g.ry} r={g.lockR} fill="#d9d5e8" />
              <SvgIcon d={ICO.cloud} x={g.rx + g.rw - (g.sm ? 6 : 9)} y={g.ry - (g.sm ? 6 : 9)} s={g.sm ? 12 : 18} color="#625d78" />
            </g>
          )}
          <circle ref={ring} r={0} cx={0} cy={g.wallY} opacity={0} fill="none" strokeWidth={2} className="stroke-wait" />
          <g ref={chip} opacity={0}>
            <rect x={g.sm ? -12 : -21} y={g.sm ? -10 : -16} width={g.sm ? 24 : 42} height={g.sm ? 20 : 32} rx={g.sm ? 7 : 11} className="fill-navy" />
            <SvgIcon d={ICO.file} x={g.sm ? -6 : -9} y={g.sm ? -6 : -9} s={g.sm ? 12 : 18} color="#fff" />
          </g>
        </svg>
      )}
      <span
        ref={tag}
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inline-flex translate-y-1 items-center gap-1 rounded-full font-medium whitespace-nowrap opacity-0 transition-[opacity,translate] duration-300 ease-out-soft data-[on]:translate-y-0 data-[on]:opacity-100",
          "h-[22px] px-2 text-[11px] lg:h-[30px] lg:gap-1.5 lg:px-3 lg:text-[14px]",
          own ? "bg-white text-accent-ink" : "bg-wait-pale text-wait"
        )}
      >
        <Tag className="size-[11px] lg:size-[13px]" strokeWidth={2} />
        <span className="lg:hidden">{own ? c.stayShort : c.leaveShort}</span>
        <span className="max-lg:hidden">{own ? c.stay : c.leave}</span>
      </span>
    </div>
  )
}

/* ---------- 2 · Cost: the same busy month; one bill prints a line per batch, the other stays one line ---------- */

const BILL_COPY = {
  en: { count: "Messages this month", bill: "Your bill", billNote: "billed per message", msgs: "messages", billed: "billed", server: "Your GPU server", serverNote: "this month", fixed: "Per-message bill", same: "none" },
  id: { count: "Pesan bulan ini", bill: "Tagihan Anda", billNote: "ditagih per pesan", msgs: "pesan", billed: "ditagih", server: "Server GPU Anda", serverNote: "bulan ini", fixed: "Tagihan per pesan", same: "tidak ada" },
}

const PER = 1500
const MONTH = 8000
const HOLD = 2000
const MAX = 42000
const SHOWN = 14

export function BillScene({ lang, own, play, token, still }: SceneProps) {
  const c = BILL_COPY[lang]
  const scene = useRef<HTMLDivElement>(null)
  const count = useRef<HTMLElement>(null)
  const paper = useRef<HTMLDivElement>(null)
  const head = useRef<HTMLParagraphElement>(null)
  const rowsEl = useRef<HTMLDivElement>(null)
  const leds = useRef<(SVGCircleElement | null)[]>([])
  const [k, setK] = useState(0)

  useClock(play && !still, token, (time) => {
    const t = still ? MONTH : time
    const q = clamp((t % (MONTH + HOLD)) / MONTH)
    const msgs = Math.round(((q * q * 0.35 + q * 0.65) * MAX) / 10) * 10
    if (count.current) count.current.textContent = num(lang, msgs)
    if (own) {
      // The server just works harder in a busy month: its lights blink faster.
      leds.current.forEach((el, j) => el?.toggleAttribute("data-hit", still ? j !== 1 : Math.sin(t * 0.005 * (0.7 + q * 2.6) + j * 2.3) > 0.35))
    } else setK(Math.floor(msgs / PER))
  })

  // The paper grows down; once it reaches the bottom it keeps printing and the top scrolls away.
  useLayoutEffect(() => {
    const s = scene.current
    const p = paper.current
    const h = head.current
    if (own || !s || !p || !h) return
    const cs = getComputedStyle(p)
    const rowH = (rowsEl.current?.firstElementChild as HTMLElement | null)?.offsetHeight || (s.clientWidth < 320 ? 20 : 30)
    const want = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + h.offsetHeight + parseFloat(getComputedStyle(h).marginBottom) + Math.max(1, k) * rowH
    const max = s.clientHeight - p.offsetTop
    p.style.height = `${Math.min(want, max)}px`
    p.toggleAttribute("data-full", want > max)
  }, [k, own, lang])

  const from = Math.max(1, k - SHOWN + 1)
  const rows = k > 0 ? Array.from({ length: k - from + 1 }, (_, i) => from + i) : []

  return (
    <div ref={scene} className="absolute inset-0">
      <p className="flex flex-col text-[11.5px] text-muted lg:text-[13.5px]">
        <span>{c.count}</span>
        <b ref={count} className="text-[22px] leading-[1.1] font-semibold tracking-[-0.03em] text-fg tabular-nums lg:text-[40px]">
          0
        </b>
      </p>
      {own ? (
        // One line on the bill, tied to the server that does the work: the busier the month, the faster its lights.
        <div className="absolute top-[52px] right-0 bottom-0 left-0 flex max-w-[440px] flex-col items-center lg:top-[84px]">
          <div className="ll-receipt flex w-full shrink-0 flex-col rounded-t-xl bg-white px-2.5 pt-2.5 pb-1.5 lg:px-5 lg:pt-4 lg:pb-2.5">
            <p className="mb-1 flex justify-between gap-2.5 text-[12px] font-semibold lg:mb-2 lg:text-[15px]">
              {c.server}
              <span className="font-normal text-muted max-lg:hidden">{c.serverNote}</span>
            </p>
            <p className="flex h-5 items-center justify-between gap-2.5 text-[11.5px] text-fg-soft lg:h-[30px] lg:text-[15px]">
              <span>{c.fixed}</span>
              <span className="font-medium text-accent-ink">{c.same}</span>
            </p>
          </div>
          <span aria-hidden="true" className="my-1.5 min-h-0 w-0.5 flex-1 rounded-full bg-[repeating-linear-gradient(to_bottom,rgb(13_11_24/0.14)_0_2px,transparent_2px_8px)] lg:my-2.5" />
          {/* On a short screen the server gives way, keeping its shape. */}
          <svg aria-hidden="true" className="mb-1 h-[40px] min-h-[48px] w-auto overflow-visible max-lg:min-h-0 lg:mb-2 lg:h-[98px]" viewBox={`0 0 84 ${rackHeight(84)}`}>
            <Rack x={0} y={0} w={84} ledRef={(i, el) => void (leds.current[i] = el)} />
          </svg>
        </div>
      ) : (
        <div
          ref={paper}
          className="ll-receipt absolute top-[52px] right-0 left-0 flex max-w-[440px] flex-col overflow-hidden rounded-t-xl bg-white px-2.5 pt-2.5 pb-1.5 transition-[height] duration-300 ease-out-soft lg:top-[84px] lg:px-5 lg:pt-4 lg:pb-2.5"
        >
          <p ref={head} className="mb-1 flex shrink-0 justify-between gap-2.5 text-[12px] font-semibold lg:mb-2 lg:text-[15px]">
            {c.bill}
            <span className="font-normal text-muted max-lg:hidden">{c.billNote}</span>
          </p>
          <div className="relative min-h-0 flex-1 overflow-hidden">
            <div ref={rowsEl} className="flex h-full flex-col justify-end">
              {rows.map((i) => (
                <p key={i} className="ll-print flex h-5 shrink-0 items-center justify-between gap-2.5 text-[11.5px] text-fg-soft tabular-nums lg:h-[30px] lg:text-[15px]">
                  <span className="lg:hidden">+{num(lang, PER)}</span>
                  <span className="max-lg:hidden">
                    {num(lang, (i - 1) * PER + 1)}–{num(lang, i * PER)} {c.msgs}
                  </span>
                  <span className="font-medium text-wait">{c.billed}</span>
                </p>
              ))}
            </div>
            <i className="pointer-events-none absolute inset-x-0 top-0 h-9 bg-linear-to-b from-white to-white/0 opacity-0 transition-opacity duration-300 [[data-full]_&]:opacity-100" />
          </div>
        </div>
      )}
    </div>
  )
}

/* ---------- 3 · Control: the same question, asked again after the provider updates its model ---------- */

const CHAT_COPY = {
  en: {
    theirs: "Their model",
    mine: "support-v3",
    q: "Can I change my delivery address?",
    updated: "Provider updated the model",
    updatedShort: "Model updated",
    pinned: "No outside updates",
    pinnedShort: "No outside updates",
    changed: "Answer changed",
    same: "Same answer",
    // A general model's answers: plausible, general, and differently put after each update.
    cloud: [
      "Usually, yes, as long as the order hasn’t shipped. Check the store’s order page.",
      "It depends on the store. Most let you edit it under Orders before it ships.",
      "Try this: open your orders, pick the order, then look for Edit address.",
    ],
    // Your own model keeps answering the same until you change it.
    own: "Yes, until the order ships. Open the order, then tap Edit address.",
  },
  id: {
    theirs: "Model penyedia",
    mine: "support-v3",
    q: "Bisa ganti alamat pengiriman?",
    updated: "Penyedia meng-update modelnya",
    updatedShort: "Model di-update",
    pinned: "Tanpa update dari luar",
    pinnedShort: "Tanpa update luar",
    changed: "Jawabannya berubah",
    same: "Jawaban tetap",
    cloud: [
      "Biasanya bisa, selama pesanan belum dikirim. Coba cek halaman pesanan di toko.",
      "Tergantung tokonya. Umumnya alamat bisa diubah di menu Pesanan sebelum dikirim.",
      "Coba langkah ini: buka Pesanan, pilih pesanannya, lalu cari Ubah alamat.",
    ],
    own: "Bisa, selama pesanan belum dikirim. Buka pesanan, lalu ketuk Ubah alamat.",
  },
}

const CHAT_CYC = 4600

export function ChatScene({ lang, own, play, token, still }: SceneProps) {
  const c = CHAT_COPY[lang]
  const ev = useRef<HTMLDivElement>(null)
  const answers = useRef<(HTMLSpanElement | null)[]>([])
  const list = own ? [c.own] : c.cloud

  useClock(play && !still, token, (time) => {
    // The first update arrives soon after the moment starts.
    const t = (still ? 3000 : time) + CHAT_CYC - 1800
    const k = Math.floor(t / CHAT_CYC)
    const ph = t % CHAT_CYC
    ev.current?.toggleAttribute("data-on", k > 0 && (own || ph < 2400))
    const show = own || k === 0 ? 0 : ph < 600 ? (k - 1) % 3 : k % 3
    answers.current.forEach((el, i) => {
      el?.toggleAttribute("data-on", i === show)
      el?.toggleAttribute("data-note", k > 0)
    })
  })

  const Chip = own ? KeyRound : Cloud
  const Ev = own ? Lock : RefreshCw
  return (
    <div className="flex flex-col gap-[7px] lg:absolute lg:inset-0 lg:gap-3.5">
      <span
        className={cn(
          "inline-flex h-6 items-center gap-1 self-start rounded-full px-2 text-[11.5px] font-medium lg:h-[30px] lg:gap-1.5 lg:px-3 lg:text-[14px]",
          own ? "bg-white text-accent-ink" : "bg-card-2 text-fg-soft"
        )}
      >
        <Chip aria-hidden="true" className="size-[11px] lg:size-[13px]" strokeWidth={2} />
        {own ? c.mine : c.theirs}
      </span>
      <p className="self-end rounded-[14px_14px_4px_14px] bg-navy px-2.5 py-[7px] text-[12.5px] leading-[1.4] text-white lg:max-w-[78%] lg:rounded-[18px_18px_6px_18px] lg:px-4 lg:py-3 lg:text-[17px] lg:leading-[1.45]">
        {c.q}
      </p>
      <div ref={ev} className="group/ev flex h-6 items-center lg:h-[30px]">
        <span
          className={cn(
            "inline-flex h-6 -translate-y-1 items-center gap-1 rounded-full px-2 whitespace-nowrap text-[11.5px] font-medium opacity-0 transition-[opacity,translate] duration-300 ease-out-soft group-data-[on]/ev:translate-y-0 group-data-[on]/ev:opacity-100 lg:h-[30px] lg:gap-1.5 lg:px-3 lg:text-[14px]",
            own ? "bg-white text-accent-ink" : "bg-wait-pale text-wait"
          )}
        >
          <Ev aria-hidden="true" className="size-[11px] lg:size-[13px]" strokeWidth={2} />
          <span className="lg:hidden">{own ? c.pinnedShort : c.updatedShort}</span>
          <span className="max-lg:hidden">{own ? c.pinned : c.updated}</span>
        </span>
      </div>
      <div className="ll-stack self-start rounded-[14px_14px_14px_4px] bg-white px-2.5 py-2 text-[12.5px] leading-[1.4] text-fg lg:max-w-[92%] lg:rounded-[18px_18px_18px_6px] lg:px-[18px] lg:py-3.5 lg:text-[18px] lg:leading-[1.45] lg:tracking-[-0.01em]">
        {list.map((a, i) => (
          <span
            key={a}
            ref={(el) => void (answers.current[i] = el)}
            className="group/a opacity-0 blur-[3px] transition-[opacity,filter] duration-300 ease-out-soft data-[on]:opacity-100 data-[on]:filter-none"
          >
            {a}
            <small
              className={cn(
                "invisible mt-1.5 block text-[11px] font-medium tracking-normal group-data-[note]/a:visible lg:mt-2 lg:text-[13px]",
                own ? "text-accent-ink" : "text-wait"
              )}
            >
              {own ? c.same : c.changed}
            </small>
          </span>
        ))}
      </div>
    </div>
  )
}
