import { useEffect, useRef } from 'react'

export default function Scenery({ autumn, active }: { autumn: boolean; active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const elapsed = useRef(0)
  useEffect(() => {
    const el = ref.current
    const ctx = el.getContext('2d')
    if (!ctx) return
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let handle: number,
      last = 0
    let seed = 51
    const rand = () => {
      seed = (seed * 16807) % 2147483647
      return seed / 2147483647
    }
    const atoms = Array.from({ length: autumn ? 50 : 158 }, () => ({
      x: rand(),
      y: rand(),
      r: rand(),
      p: rand() * 6.28,
    }))
    const reflections = autumn ? [] : atoms.slice(0, 100)
    function paint(ms: number) {
      if (active && !motion.matches) handle = requestAnimationFrame(paint)
      if (ms && ms - last < 33) return
      if (last && ms) elapsed.current += Math.min(ms - last, 80)
      last = ms
      const t = elapsed.current * 0.001,
        w = el.clientWidth,
        h = el.clientHeight
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = autumn ? '#ffebbb' : '#fefaff'
      for (let i = 0; i < atoms.length; i++) {
        const { x, y, r, p } = atoms[i]
        const v = x * w + (autumn ? Math.sin(p + t * 0.42) * 40 : 0)
        const u = autumn ? (y * h + t * (2 + 3 * r)) % h : y * h * 0.68
        const radius = 0.18 + r * r * (autumn ? 1.6 : 0.92)
        const a = 0.55 + 0.44 * Math.sin(p + t * (0.3 + 0.9 * r))
        ctx.globalAlpha = a * (autumn ? 0.7 : 1 - u / h)
        ctx.beginPath()
        ctx.arc(v, u, radius, 0, Math.PI * 2)
        ctx.fill()
        if (!autumn && i % 47 === 0) {
          const s = 3 + 4 * r
          ctx.beginPath()
          ctx.moveTo(v, u - s)
          ctx.quadraticCurveTo(v + 0.32, u - 0.3, v + s * 0.7, u)
          ctx.quadraticCurveTo(v + 0.3, u + 0.3, v, u + s)
          ctx.quadraticCurveTo(v - 0.3, u + 0.3, v - s * 0.7, u)
          ctx.quadraticCurveTo(v - 0.3, u - 0.32, v, u - s)
          ctx.fill()
        }
      }
      if (!autumn) {
        for (const { x, y, r, p } of reflections) {
          ctx.globalAlpha = (0.5 + 0.5 * Math.cos(p + t * 1.55)) * 0.24
          const left = x * w + Math.sin(t * 0.55 + p) * 15,
            top = h * (0.745 + 0.24 * y) + 2 * Math.sin(t + p)
          ctx.fillRect(left, top, 2 + 12 * r, 0.42 + y * 0.4)
        }
      }
    }
    function resize() {
      cancelAnimationFrame(handle)
      const k = Math.min(devicePixelRatio, 2, Math.sqrt(3_200_000 / (el.clientWidth * el.clientHeight)))
      el.width = el.clientWidth * k
      el.height = el.clientHeight * k
      ctx.scale(k, k)
      paint(0)
    }
    resize()
    motion.addEventListener('change', resize)
    window.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(handle)
      motion.removeEventListener('change', resize)
      window.removeEventListener('resize', resize)
    }
  }, [autumn, active])
  return (
    <div className={active ? 'effects' : 'effects still'} aria-hidden="true">
      <canvas ref={ref} />
      {!autumn && (
        <>
          <i className="shooting" />
          <i className="shooting small-star" />
          <i className="shooting last-star" />
        </>
      )}
    </div>
  )
}
