import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import { mediaUrl } from '@/lib/media'
import type { Photo } from '@/data/photos'

export default function PhotoViewer({ items, label }: { items: Photo[]; label?: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const swipe = useRef<{ id: number; x: number; y: number } | null>(null)
  const [ready, setReady] = useState<Set<string>>(() => new Set())
  const [selected, select] = useState<string | null>(null)
  // Give each entry its identity before filtering. If an earlier image finishes
  // loading, only the position of the open photo should change.
  const photos = useMemo(
    () =>
      items.map(({ url, caption }, i) => ({
        id: i + ':' + url,
        src: mediaUrl(url),
        caption,
      })),
    [items],
  )
  const list = photos.filter((p) => ready.has(p.src))
  const index = list.findIndex((p) => p.id === selected)
  const current = list[index]

  function move(step: number) {
    if (list.length < 2) return
    select((id) => {
      const i = list.findIndex((p) => p.id === id)
      return i < 0 ? id : list[(i + step + list.length) % list.length].id
    })
  }

  function remove(src: string) {
    setReady((previous) => {
      const next = new Set(previous)
      next.delete(src)
      return next
    })
  }

  useEffect(() => {
    const sources = new Set(photos.map((p) => p.src).filter(Boolean))
    const images = Array.from(sources, (src) => {
      const img = new Image()
      img.onload = () => setReady((prev) => (prev.has(src) ? prev : new Set(prev).add(src)))
      img.src = src
      return img
    })
    return () => {
      images.forEach((img) => (img.onload = null))
    }
  }, [photos])

  useEffect(() => {
    if (selected && !current) {
      dialog.current?.close()
      select(null)
    }
  }, [selected, current])

  if (!list.length) return null
  return (
    <section className="album">
      {label && <h2>{label}</h2>}
      <div className="photos">
        {list.map(({ id, src, caption }, i) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              select(id)
              dialog.current?.showModal()
            }}
          >
            <img src={src} onError={() => remove(src)} alt={caption || '查看照片 ' + (i + 1)} />
            {caption && <span>{caption}</span>}
          </button>
        ))}
      </div>
      <dialog
        className="lightbox"
        ref={dialog}
        aria-label="查看大图"
        onClose={(e) => {
          if (e.currentTarget.open) return
          swipe.current = null
          select(null)
        }}
        onTouchStart={(e) => {
          swipe.current = null
          if (e.touches.length !== 1 || (e.target as Element).closest('button')) return
          if ((window.visualViewport?.scale ?? 1) > 1.01) return
          const touch = e.touches[0]
          swipe.current = { id: touch.identifier, x: touch.clientX, y: touch.clientY }
        }}
        onTouchCancel={() => {
          swipe.current = null
        }}
        onTouchEnd={(e) => {
          const start = swipe.current
          swipe.current = null
          if (!start || e.touches.length || e.changedTouches.length !== 1) return
          const end = e.changedTouches[0]
          if (end.identifier !== start.id) return
          const dx = end.clientX - start.x
          const dy = end.clientY - start.y
          if (Math.abs(dx) < 48 || Math.abs(dx) <= Math.abs(dy) * 1.4) return
          e.preventDefault()
          move(dx > 0 ? -1 : 1)
        }}
        onKeyDown={(e) => {
          if (e.altKey || e.ctrlKey || e.metaKey) return
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
          e.preventDefault()
          move(e.key === 'ArrowLeft' ? -1 : 1)
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close()
        }}
      >
        {current && (
          <>
            <img
              key={current.id}
              src={current.src}
              alt={current.caption || '乐队照片'}
              onError={() => remove(current.src)}
            />
            <p aria-live="polite" aria-atomic="true">
              <span>{current.caption}</span>{' '}
              <small>
                {index + 1} / {list.length}
              </small>
            </p>
          </>
        )}
        <button className="circle" aria-label="关闭大图" onClick={() => dialog.current?.close()}>
          <X />
        </button>
        {list.length > 1 && (
          <>
            <button className="circle prev" aria-label="上一张" onClick={() => move(-1)}>
              <ArrowLeft />
            </button>
            <button className="circle next" aria-label="下一张" onClick={() => move(1)}>
              <ArrowRight />
            </button>
          </>
        )}
      </dialog>
    </section>
  )
}
