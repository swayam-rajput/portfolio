'use client'

import { useEffect, useRef } from 'react'

type Props = {
    /** Width in px of your centered content column (match your max-w) */
    contentWidth?: number
    /** Which gutter the fish lives in */
    side?: 'left' | 'right'
    cellW?: number
    cellH?: number
    color?: string
    opacity?: number
}

type Pt = { x: number; y: number }

const TAU = Math.PI * 2
const SS = 3 // samples per cell, per axis
const ATTRACT_SECONDS = 6
const MAX_TURN = 2.2 // rad/s
const MAX_DT = 1 / 20
const MIN_GUTTER = 150

// Half-width of the body from head (0) to tail (N-1), as a fraction of r
const PROFILE = [0.45, 0.85, 1, 0.92, 0.75, 0.55, 0.38, 0.26, 0.18]
const N = PROFILE.length
const SPACING = 0.8

const rand = (a: number, b: number) => a + Math.random() * (b - a)
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
const ease = (dt: number, rate: number) => 1 - Math.exp(-dt * rate)
const sstep = (a: number, b: number, x: number) => {
    const t = clamp((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)
}

function smoothClosed(g: CanvasRenderingContext2D, pts: Pt[]) {
    const n = pts.length
    const last = pts[n - 1]
    g.beginPath()
    g.moveTo((last.x + pts[0].x) / 2, (last.y + pts[0].y) / 2)
    for (let i = 0; i < n; i++) {
        const p = pts[i]
        const q = pts[(i + 1) % n]
        g.quadraticCurveTo(p.x, p.y, (p.x + q.x) / 2, (p.y + q.y) / 2)
    }
    g.closePath()
}

export function KoiPond({
    contentWidth = 960,
    side = 'right',
    cellW = 8,
    cellH = 12,
    color = '#e8702f',
    opacity = 0.9,
}: Props) {
    const canvasRef = useRef<HTMLCanvasElement>(null)

    useEffect(() => {
        const canvas = canvasRef.current
        const ctx = canvas?.getContext('2d')
        if (!canvas || !ctx) return

        const buf = document.createElement('canvas')
        const bctx = buf.getContext('2d', { willReadFrequently: true })
        if (!bctx) return

        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        const fontPx = (cellW * 1.3).toFixed(1)
        let family = 'ui-monospace, Menlo, Consolas, monospace'

        let W = 0, H = 0, k = 1
        let COLS = 0, ROWS = 0, scale = 1
        let zone = { x0: 0, x1: 0, y0: 0, y1: 0 }
        let enabled = false
        let raf = 0
        let simT = 0
        let pressed = false
        let target: { x: number; y: number; until: number } | null = null

        // The fish
        const fish = {
            x: 0, y: 0,
            angle: rand(0, TAU),
            omega: 0,
            attr: 0,
            v: 26,
            speed: 26,
            r: 16,
            dir: (Math.random() > 0.5 ? 1 : -1) as 1 | -1,
            orbit: 60,
            swim: rand(0, TAU),
            p1: rand(0, TAU),
            p2: rand(0, TAU),
            segs: [] as Pt[],
            pts: [] as Pt[],
            placed: false,
        }

        const place = (x: number, y: number) => {
            fish.x = x
            fish.y = y
            const gap = fish.r * SPACING
            fish.segs = Array.from({ length: N }, (_, i) => ({
                x: x - Math.cos(fish.angle) * gap * i,
                y: y - Math.sin(fish.angle) * gap * i,
            }))
            fish.pts = fish.segs.map(p => ({ ...p }))
            fish.placed = true
        }

        const step = (dt: number) => {
            simT += dt
            const f = fish
            const live = !!target && simT < target.until
            f.attr += ((live ? 1 : 0) - f.attr) * ease(dt, 2.2)

            // Desired turn rate: wander, blended toward the tap
            let want = Math.sin(simT * 0.6 + f.p1) * 0.8 + Math.sin(simT * 0.23 + f.p2) * 0.5
            let boost = 1
            if (target && f.attr > 0.001) {
                const dx = target.x - f.x
                const dy = target.y - f.y
                const dist = Math.hypot(dx, dy)
                const w = 1 - sstep(f.orbit, f.orbit * 2.5, dist)
                const swing = (Math.PI / 2 - clamp((dist - f.orbit) / f.orbit, -1, 1) * 0.6) * f.dir * w
                const chase = wrap(Math.atan2(dy, dx) + swing - f.angle) * 3.2
                want = want * (1 - f.attr) + chase * f.attr
                boost += 0.9 * sstep(f.orbit * 2.5, f.orbit * 5, dist) * f.attr
            }

            // Keep clear of the gutter edges
            const pad = 110
            let px = 0, py = 0
            if (f.x < zone.x0 + pad) px += (zone.x0 + pad - f.x) / pad
            if (f.x > zone.x1 - pad) px -= (f.x - (zone.x1 - pad)) / pad
            if (f.y < zone.y0 + pad) py += (zone.y0 + pad - f.y) / pad
            if (f.y > zone.y1 - pad) py -= (f.y - (zone.y1 - pad)) / pad
            const m = Math.min(1, Math.hypot(px, py))
            if (m > 0) want += wrap(Math.atan2(py, px) - f.angle) * 3.5 * m * m

            // Turning has inertia
            want = clamp(want, -MAX_TURN, MAX_TURN)
            f.omega += (want - f.omega) * ease(dt, 5)
            f.angle += f.omega * dt

            // Speed eases up and down
            const goal = f.speed * (0.88 + 0.12 * Math.sin(simT * 0.9 + f.p1)) * boost
            f.v += (goal - f.v) * ease(dt, 1.6)
            f.x = clamp(f.x + Math.cos(f.angle) * f.v * dt, zone.x0, zone.x1)
            f.y = clamp(f.y + Math.sin(f.angle) * f.v * dt, zone.y0, zone.y1)
            f.swim += dt * (3.2 + f.v * 0.07)

            // Each segment follows the one in front
            const gap = f.r * SPACING
            f.segs[0].x = f.x
            f.segs[0].y = f.y
            for (let i = 1; i < N; i++) {
                const a = f.segs[i - 1]
                const b = f.segs[i]
                const dx = b.x - a.x
                const dy = b.y - a.y
                const d = Math.hypot(dx, dy) || 1
                b.x = a.x + (dx / d) * gap
                b.y = a.y + (dy / d) * gap
            }

            // Side-to-side wiggle, stronger toward the tail
            const amp = f.r * 0.45 * clamp(f.v / f.speed, 0.55, 1.4)
            for (let i = 0; i < N; i++) {
                const prev = f.segs[Math.max(0, i - 1)]
                const next = f.segs[Math.min(N - 1, i + 1)]
                const dx = prev.x - next.x
                const dy = prev.y - next.y
                const d = Math.hypot(dx, dy) || 1
                const off = Math.sin(f.swim - i * 0.6) * amp * (i / (N - 1)) ** 1.3
                f.pts[i].x = f.segs[i].x + (-dy / d) * off
                f.pts[i].y = f.segs[i].y + (dx / d) * off
            }
        }

        // One filled shape: a rounded body and a small forked tail
        const drawFish = (g: CanvasRenderingContext2D) => {
            const R = fish.r
            const P = fish.pts
            const tx: number[] = [], ty: number[] = []
            for (let i = 0; i < N; i++) {
                const a = P[Math.max(0, i - 1)]
                const b = P[Math.min(N - 1, i + 1)]
                const dx = a.x - b.x
                const dy = a.y - b.y
                const d = Math.hypot(dx, dy) || 1
                tx.push(dx / d)
                ty.push(dy / d)
            }

            const outline: Pt[] = [{ x: P[0].x + tx[0] * R * 0.5, y: P[0].y + ty[0] * R * 0.5 }]
            for (let i = 0; i < N; i++) {
                const w = PROFILE[i] * R * 0.9
                outline.push({ x: P[i].x - ty[i] * w, y: P[i].y + tx[i] * w })
            }
            outline.push({ x: P[N - 1].x, y: P[N - 1].y })
            for (let i = N - 1; i >= 0; i--) {
                const w = PROFILE[i] * R * 0.9
                outline.push({ x: P[i].x + ty[i] * w, y: P[i].y - tx[i] * w })
            }
            g.fillStyle = '#000'
            smoothClosed(g, outline)
            g.fill()

            const base = P[N - 1]
            const ta = Math.atan2(-ty[N - 1], -tx[N - 1]) + Math.sin(fish.swim - N * 0.6) * 0.4
            const L = R * 2.4
            const pt = (da: number, len: number): Pt => ({
                x: base.x + Math.cos(ta + da) * len,
                y: base.y + Math.sin(ta + da) * len,
            })
            const l = pt(-0.4, L)
            const r = pt(0.4, L)
            const n = pt(0, R * 1.2)
            g.beginPath()
            g.moveTo(base.x, base.y)
            g.lineTo(l.x, l.y)
            g.lineTo(n.x, n.y)
            g.lineTo(r.x, r.y)
            g.closePath()
            g.fill()
        }

        const render = () => {
            bctx.setTransform(1, 0, 0, 1, 0, 0)
            bctx.clearRect(0, 0, buf.width, buf.height)
            bctx.setTransform(SS / cellW, 0, 0, SS / cellH, 0, 0)
            drawFish(bctx)

            ctx.setTransform(k, 0, 0, k, 0, 0)
            ctx.clearRect(0, 0, W, H)
            ctx.font = `500 ${fontPx}px ${family}`
            ctx.textAlign = 'center'
            ctx.textBaseline = 'middle'
            ctx.fillStyle = color

            // Only the cells around the fish are read
            let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
            for (const p of fish.pts) {
                if (p.x < minX) minX = p.x
                if (p.x > maxX) maxX = p.x
                if (p.y < minY) minY = p.y
                if (p.y > maxY) maxY = p.y
            }
            const mg = fish.r * 3.2
            const ci0 = Math.max(0, Math.floor((minX - mg) / cellW))
            const ci1 = Math.min(COLS - 1, Math.floor((maxX + mg) / cellW))
            const cj0 = Math.max(0, Math.floor((minY - mg) / cellH))
            const cj1 = Math.min(ROWS - 1, Math.floor((maxY + mg) / cellH))
            if (ci1 < ci0 || cj1 < cj0) return
            const cw = ci1 - ci0 + 1
            const ch = cj1 - cj0 + 1
            const d = bctx.getImageData(ci0 * SS, cj0 * SS, cw * SS, ch * SS).data
            const rw = cw * SS * 4

            for (let j = 0; j < ch; j++) {
                for (let i = 0; i < cw; i++) {
                    let a = 0
                    for (let v = 0; v < SS; v++) {
                        for (let u = 0, p = (j * SS + v) * rw + i * SS * 4; u < SS; u++, p += 4) a += d[p + 3]
                    }
                    const cover = a / (255 * SS * SS)
                    if (cover < 0.2) continue
                    ctx.fillText(
                        cover < 0.5 ? '.' : 'o',
                        (ci0 + i) * cellW + cellW / 2,
                        (cj0 + j) * cellH + cellH / 2
                    )
                }
            }
        }

        const layout = () => {
            W = window.innerWidth
            H = window.innerHeight
            k = Math.min(window.devicePixelRatio || 1, 2)
            canvas.width = Math.max(1, Math.round(W * k))
            canvas.height = Math.max(1, Math.round(H * k))
            COLS = Math.ceil(W / cellW)
            ROWS = Math.ceil(H / cellH)
            buf.width = COLS * SS
            buf.height = ROWS * SS

            const gutter = (W - contentWidth) / 2
            enabled = gutter >= MIN_GUTTER
            if (!enabled) {
                ctx.setTransform(1, 0, 0, 1, 0, 0)
                ctx.clearRect(0, 0, canvas.width, canvas.height)
                return
            }

            scale = clamp((gutter - 56) / 300, 0.7, 1.2)
            fish.r = 16 * scale
            fish.orbit = 60 * scale
            zone =
                side === 'left'
                    ? { x0: 16, x1: gutter - 56, y0: 24, y1: H - 24 }
                    : { x0: W - gutter + 56, x1: W - 16, y0: 24, y1: H - 24 }
            target = null

            if (!fish.placed) {
                place(rand(zone.x0, zone.x1), rand(zone.y0, zone.y1))
            } else {
                const cx = clamp(fish.x, zone.x0, zone.x1)
                const cy = clamp(fish.y, zone.y0, zone.y1)
                place(cx, cy)
            }

            if (reduceMotion) {
                for (let i = 0; i < 120; i++) step(1 / 30)
                render()
            }
        }

        // Tap or drag: the fish swims over and circles the spot
        const aimAt = (e: PointerEvent) => {
            if (!enabled || reduceMotion) return
            const rect = canvas.getBoundingClientRect()
            target = {
                x: clamp(e.clientX - rect.left, zone.x0 + 24, zone.x1 - 24),
                y: clamp(e.clientY - rect.top, zone.y0 + 24, zone.y1 - 24),
                until: simT + ATTRACT_SECONDS,
            }
        }
        const onDown = (e: PointerEvent) => {
            if (e.pointerType === 'mouse' && e.button !== 0) return
            pressed = true
            aimAt(e)
        }
        const onMove = (e: PointerEvent) => { if (pressed) aimAt(e) }
        const onUp = () => { pressed = false }

        const readFont = () => {
            const fam = getComputedStyle(document.body).getPropertyValue('--font-mono').trim()
            if (fam) family = fam
        }

        readFont()
        layout()
        document.fonts.ready.then(() => {
            readFont()
            if (reduceMotion && enabled) render()
        })
        window.addEventListener('resize', layout)
        window.addEventListener('pointerdown', onDown, { passive: true })
        window.addEventListener('pointermove', onMove, { passive: true })
        window.addEventListener('pointerup', onUp, { passive: true })
        window.addEventListener('pointercancel', onUp, { passive: true })

        if (!reduceMotion) {
            let last = 0
            const frame = (now: number) => {
                raf = requestAnimationFrame(frame)
                const dt = Math.min(MAX_DT, (now - (last || now)) / 1000)
                last = now
                if (document.hidden || !enabled) return
                step(dt)
                render()
            }
            raf = requestAnimationFrame(frame)
        }

        return () => {
            cancelAnimationFrame(raf)
            window.removeEventListener('resize', layout)
            window.removeEventListener('pointerdown', onDown)
            window.removeEventListener('pointermove', onMove)
            window.removeEventListener('pointerup', onUp)
            window.removeEventListener('pointercancel', onUp)
        }
    }, [contentWidth, side, cellW, cellH, color])

    // Fade out toward the content column
    const half = contentWidth / 2
    const mask = `linear-gradient(to right, #000 0, #000 calc(50% - ${half + 48}px), transparent calc(50% - ${half}px), transparent calc(50% + ${half}px), #000 calc(50% + ${half + 48}px), #000 100%)`

    return (
        <canvas
            ref={canvasRef}
            id="koi-canvas"
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-0 h-full w-full print:hidden"
            style={{ opacity, maskImage: mask, WebkitMaskImage: mask }}
        />
    )
}
