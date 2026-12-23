import { Expand, Minimize, Play, X } from 'lucide-react'
import { useState, useEffect, useRef, useCallback } from 'react'
import type { Show } from '@/data/shows'
import { mediaUrl } from '@/lib/media'

// Reuse the same check across route changes and React's extra development mount.
// A fallback to the SPA shell also returns 200, so a status-only check is insufficient.
const pending = new Map<string, Promise<boolean>>()
const available = new Set<string>()

function checkStage(url: string) {
  if (available.has(url)) return Promise.resolve(true)
  const current = pending.get(url)
  if (current) return current
  const controller = new AbortController()
  const deadline = window.setTimeout(() => controller.abort(), 10000)
  const request = fetch(url, { signal: controller.signal })
    .then(async (response) => {
      if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) return false
      const page = await response.text()
      if (!page.includes('mountReplay(') || page.includes('id="root"')) return false
      available.add(url)
      return true
    })
    .catch(() => false)
    .finally(() => {
      clearTimeout(deadline)
      pending.delete(url)
    })
  pending.set(url, request)
  return request
}

function Player({ show, close }: { show: Show; close: () => void }) {
  const shell = useRef<HTMLDialogElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const [full, setFull] = useState(false)
  useEffect(() => {
    const node = shell.current
    const opener = document.activeElement
    node.showModal()
    const receive = (e: MessageEvent) => {
      if (
        e.source === frame.current?.contentWindow &&
        e.origin === location.origin &&
        e.data === 'stage-close'
      )
        close()
    }
    const fullscreen = () => setFull(!!document.fullscreenElement)
    window.addEventListener('message', receive)
    document.addEventListener('fullscreenchange', fullscreen)
    return () => {
      window.removeEventListener('message', receive)
      document.removeEventListener('fullscreenchange', fullscreen)
      if (document.fullscreenElement === document.documentElement)
        void document.exitFullscreen().catch(() => {})
      node.close()
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true })
    }
  }, [close])
  return (
    <dialog ref={shell} className="stage-modal" onCancel={close} aria-label="舞台重现">
      <div className="stage-tools">
        <span className={show.id + '-name'}>{show.title}</span>
        <small>舞台重现 · 无声版</small>
        {document.fullscreenEnabled && (
          <button
            aria-label={full ? '退出全屏' : '全屏'}
            title={full ? '退出全屏' : '全屏'}
            onClick={async () => {
              try {
                if (document.fullscreenElement) await document.exitFullscreen()
                else await document.documentElement.requestFullscreen()
              } catch {
                /* The player also fills the viewport without fullscreen. */
              }
              frame.current?.focus()
            }}
          >
            {full ? <Minimize /> : <Expand />}
          </button>
        )}
        <button onClick={close} aria-label="退出舞台">
          <X />
        </button>
      </div>
      <iframe
        title={show.title + ' 舞台回放'}
        ref={frame}
        onLoad={() => frame.current?.focus()}
        src={mediaUrl(show.stage)}
      />
    </dialog>
  )
}

export default function Stage({ show }: { show: Show }) {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  const url = mediaUrl(show.stage)
  const [check, setCheck] = useState<{ url: string; ok: boolean } | null>(() =>
    available.has(url) ? { url, ok: true } : null,
  )
  useEffect(() => {
    if (!url) return
    let mounted = true
    void checkStage(url).then((ok) => {
      if (mounted) setCheck({ url, ok })
    })
    return () => {
      mounted = false
    }
  }, [url])
  if (!url || (check?.url === url && !check.ok)) return null
  if (check?.url !== url) return <span className="action stage-pending" aria-hidden="true" />
  return (
    <>
      <button className="action primary" onClick={() => setOpen(true)}>
        <Play size={16} fill="currentColor" />
        舞台重现
      </button>
      {open && <Player show={show} close={close} />}
    </>
  )
}
