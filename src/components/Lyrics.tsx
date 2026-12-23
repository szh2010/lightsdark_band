import { Pause, Play, SkipForward } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { shows, type Side } from '@/data/shows'
import { stageLyrics } from '@/data/stageLyrics'
import { songs } from '@/data/songs'

const archive = songs
  .map((s) => ({ title: s.title, lyrics: (s.lyrics ?? []).map((l) => l.trim()).filter(Boolean) }))
  .filter((s) => s.lyrics.length)
const tracks = (side: Side) => [{ title: shows[side].title, lyrics: stageLyrics[side] }, ...archive]
const lists = { autumn: tracks('autumn'), ocean: tracks('ocean') }
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const interval = 6800

export default function Lyrics({ side, active }: { side: Side; active: boolean }) {
  const list = lists[side]
  const [track, setTrack] = useState(0)
  const [row, setRow] = useState(0)
  const [manual, setManual] = useState(() => motion.matches)
  const { title, lyrics } = list[track]
  const cue = track + '-' + row
  const playing = active && !manual
  const time = useRef({ cue, remaining: interval })

  useEffect(() => {
    const update = () => setManual(motion.matches)
    motion.addEventListener('change', update)
    return () => motion.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (time.current.cue !== cue) time.current = { cue, remaining: interval }
    if (!playing) return
    const start = performance.now()
    const timer = window.setTimeout(() => setRow((i) => (i + 1) % lyrics.length), time.current.remaining)
    return () => {
      clearTimeout(timer)
      time.current.remaining = Math.max(0, time.current.remaining - (performance.now() - start))
    }
  }, [cue, playing, lyrics.length])

  const next = () => setRow((i) => (i + 1) % lyrics.length)
  const toggle = manual ? '继续自动切换歌词' : '暂停自动切换歌词'
  return (
    <div className="lyric" role="group" aria-label={'歌词 · ' + title}>
      <button
        className="lyric-play"
        onClick={() => setManual((v) => !v)}
        title={toggle}
        aria-label={toggle}
      >
        <svg
          className="lyric-time"
          viewBox="0 0 32 32"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          aria-hidden="true"
        >
          <circle cx="16" cy="16" r="14" opacity=".32" />
          <circle
            key={cue}
            cx="16"
            cy="16"
            r="14"
            pathLength="1"
            strokeDasharray="1"
            strokeDashoffset="1"
            style={{
              animationDuration: interval + 'ms',
              animationPlayState: playing ? 'running' : 'paused',
            }}
          />
        </svg>
        {manual ? <Play size={12} fill="currentColor" /> : <Pause size={12} fill="currentColor" />}
      </button>
      <button
        className="lyric-line"
        onClick={next}
        title="下一句歌词"
        aria-label={'下一句歌词，当前为' + lyrics[row]}
      >
        <small>{title}</small>
        <span key={cue}>{lyrics[row]}</span>
      </button>
      {list.length > 1 && (
        <button
          className="lyric-skip"
          title="换一首歌词"
          aria-label="切换歌词曲目"
          onClick={() => {
            setTrack((i) => (i + 1) % list.length)
            setRow(0)
          }}
        >
          <SkipForward size={16} />
        </button>
      )}
    </div>
  )
}
