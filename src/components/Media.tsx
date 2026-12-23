import { ArrowUpRight } from 'lucide-react'
import { useState, type SyntheticEvent } from 'react'
import { mediaUrl, cover } from '@/lib/media'
import type { Show } from '@/data/shows'
import { externalUrl } from '@/store/mediaStore'

function pauseOtherRecordings({ currentTarget }: SyntheticEvent<HTMLMediaElement>) {
  if (currentTarget.paused) return
  document.querySelectorAll<HTMLMediaElement>('.recordings audio, .recordings video').forEach((player) => {
    if (player !== currentTarget && !player.paused) player.pause()
  })
}

export default function Media({ show, compact = false }: { show: Show; compact?: boolean }) {
  const [failed, setFailed] = useState({ video: '', audio: '' })
  const video = mediaUrl(show.video)
  const audio = mediaUrl(show.audio)
  const link = externalUrl(show.watchUrl)
  const hasVideo = video && video !== failed.video
  const hasAudio = audio && audio !== failed.audio
  if (!hasVideo && !hasAudio && !link) return null
  return (
    <section className="recordings">
      <h2 className={compact ? show.id + '-name' : ''}>{compact ? show.title : '现场影音'}</h2>
      {hasVideo && (
        <video
          key={'video:' + video}
          controls
          playsInline
          preload="metadata"
          poster={cover(show.id)}
          src={video}
          onPlay={pauseOtherRecordings}
          onError={() => setFailed((f) => ({ ...f, video }))}
          aria-label={show.title + ' 视频'}
        />
      )}
      {hasAudio && (
        <audio
          key={'audio:' + audio}
          controls
          preload="metadata"
          src={audio}
          onPlay={pauseOtherRecordings}
          onError={() => setFailed((f) => ({ ...f, audio }))}
          aria-label={show.title + ' 音频'}
        />
      )}
      {link && (
        <a className="action secondary" href={link} target="_blank" rel="noreferrer">
          观看演出 <ArrowUpRight size={18} />
        </a>
      )}
    </section>
  )
}
