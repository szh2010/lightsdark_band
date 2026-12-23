import { useEffect, useRef, useState } from 'react'
import { Download, Ticket as TicketIcon, X } from 'lucide-react'
import type { Show } from '@/data/shows'
import './Ticket.css'

// The preview and downloaded file use the same artwork, including the die cuts.
async function makeTicket(show: Show): Promise<Blob> {
  const autumn = show.id === 'autumn'
  const side = autumn ? 'A' : 'B'
  const ink = autumn ? '#203f33' : '#fff9ee'
  const accent = autumn ? '#9d421d' : '#ffe2b0'
  const paper = autumn ? '#f9ebce' : '#0d1d33'
  const art = new Image()
  art.src = import.meta.env.BASE_URL + (autumn ? 'art/autumn.jpg' : 'art/night.jpeg')
  await Promise.allSettled([
    art.decode(),
    document.fonts.load('700 100px "Playfair Display"'),
    document.fonts.load('600 295px Waterfall'),
    document.fonts.load('500 42px "Noto Sans SC"', show.event),
    document.fonts.load('700 42px "Noto Serif SC"', show.event),
  ])

  const canvas = document.createElement('canvas')
  canvas.width = 1800
  canvas.height = 810
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable')
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const serif = '"Playfair Display", "Noto Serif SC", Georgia, serif'
  const sans = '"Noto Sans SC",Arial, "Microsoft Yahei", sans-serif'

  function star(x: number, y: number, r: number) {
    ctx.save()
    ctx.translate(x, y)
    ctx.beginPath()
    ctx.moveTo(0, -r)
    for (let i = 0; i < 4; i++) {
      ctx.quadraticCurveTo(0, 0, r, 0)
      ctx.rotate(Math.PI / 2)
    }
    ctx.fill()
    ctx.restore()
  }

  // 16:9 artwork and a contrasting tear-off strip.
  ctx.beginPath()
  ctx.roundRect(0, 0, 1800, 810, 30)
  for (const y of [0, 810]) {
    ctx.moveTo(1476, y)
    ctx.arc(1440, y, 36, 0, 2 * Math.PI)
  }
  ctx.clip('evenodd')
  ctx.fillStyle = paper
  ctx.fillRect(0, 0, 1440, 810)
  if (art.naturalWidth) ctx.drawImage(art, 0, 0, 1440, 810)
  const wash = ctx.createRadialGradient(720, 400, 110, 720, 400, 680)
  wash.addColorStop(0, autumn ? '#fff4ddbc' : '#07172bb0')
  wash.addColorStop(1, 'transparent')
  ctx.fillStyle = wash
  ctx.fillRect(0, 0, 1440, 810)

  ctx.fillStyle = ink
  ctx.font = 'bold 36px ' + sans
  ctx.fillText('暗 夜 星 空 乐 队', 720, 164)
  ctx.fillStyle = accent
  star(508, 164, 20)
  star(932, 164, 20)
  ctx.fillStyle = ink
  if (autumn) {
    ctx.save()
    ctx.translate(720, 405)
    ctx.rotate((-1.1 * Math.PI) / 180)
    ctx.fillStyle = '#2F4F3E'
    ctx.font = '700 82px ' + serif
    ctx.letterSpacing = '0.82px'
    ctx.fillText(show.title, 0, 0, 1140)
    ctx.restore()
  } else {
    const lettering = ctx.createLinearGradient(207, 292, 1233, 548)
    lettering.addColorStop(0, '#FFEAA0')
    lettering.addColorStop(0.48, '#FF8DB7')
    lettering.addColorStop(1, '#4FB8FF')
    ctx.save()
    ctx.fillStyle = lettering
    ctx.font = '600 295px Waterfall, cursive'
    ctx.letterSpacing = '3.54px'
    ctx.fillText(show.title, 720, 395, 1140)
    ctx.restore()
  }
  ctx.fillStyle = ink
  ctx.font = 'bold 42px ' + serif
  ctx.fillText(show.year + '  ·  ' + show.event, 720, 615, 840)

  ctx.fillStyle = ink
  ctx.fillRect(1440, 0, 360, 810)
  ctx.fillStyle = paper
  ctx.strokeStyle = paper
  ctx.globalAlpha = 0.55
  ctx.setLineDash([10, 12])
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(1452, 52)
  ctx.lineTo(1452, 758)
  ctx.stroke()
  ctx.setLineDash([])
  ctx.globalAlpha = 1
  ctx.translate(1623, 405)
  ctx.font = 'bold 30px ' + sans
  ctx.fillText('LIGHTSDARK', 0, -292)
  ctx.font = '25px ' + sans
  ctx.fillText('L I V E   /   ' + show.year, 0, -248)
  ctx.font = 'bold 32px ' + sans
  ctx.fillText('S I D E', 0, -163)
  for (const radius of [92, 102, 110, 118, 126]) {
    ctx.globalAlpha = radius === 126 ? 0.9 : 0.35
    ctx.beginPath()
    ctx.arc(0, 0, radius, 0, 2 * Math.PI)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  ctx.font = 'italic 128px ' + serif
  ctx.fillText(side, -3, 9)
  star(0, 188, 25)
  ctx.font = 'bold 37px ' + serif
  ctx.fillText('纪 念 票 根', 0, 279)

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('PNG unavailable'))), 'image/png')
  })
}

export default function Ticket({ show }: { show: Show }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  const [url, setUrl] = useState('')
  const [error, setError] = useState(false)

  useEffect(() => {
    if (!open) return
    let cancelled = false
    let preview = ''
    makeTicket(show)
      .then((blob) => {
        if (cancelled) return
        preview = URL.createObjectURL(blob)
        setUrl(preview)
      })
      .catch(() => {
        if (!cancelled) setError(true)
      })
    return () => {
      cancelled = true
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [open, show])

  return (
    <>
      <button
        type="button"
        className="action secondary"
        onClick={() => {
          setError(false)
          setUrl('')
          dialog.current?.showModal()
          setOpen(true)
        }}
      >
        <TicketIcon size={18} aria-hidden />
        纪念票根
      </button>
      <dialog
        ref={dialog}
        className="ticket-dialog"
        aria-label={show.event + '纪念票根'}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close()
        }}
      >
        <div className="ticket-sheet">
          <div className="ticket-heading">
            <span>{show.event} · 纪念票根</span>
            <button type="button" aria-label="关闭纪念票根" onClick={() => dialog.current?.close()}>
              <X size={21} aria-hidden />
            </button>
          </div>
          <div className="ticket-art" role="status">
            {open &&
              (url ? (
                <img src={url} alt={show.year + ' ' + show.event + ' · ' + show.title + ' 纪念票根'} />
              ) : error ? (
                '票根生成失败，请稍后重试'
              ) : (
                '正在生成票根…'
              ))}
          </div>
          {open && url && (
            <a className="action primary" download={`Lightsdark-${show.year}-${show.event}.png`} href={url}>
              <Download size={18} aria-hidden />
              保存票根
            </a>
          )}
        </div>
      </dialog>
    </>
  )
}
