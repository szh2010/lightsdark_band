import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useState } from 'react'
import { useThemeStore } from '@/store/themeStore'
import { shows, type Side } from '@/data/shows'
import Lyrics from '@/components/Lyrics'
import { useHomeActivity } from '@/hooks/useHomeActivity'
import { cover } from '@/lib/media'
import Scenery from '@/components/Scenery'
import Stage from '@/components/Stage'
import ShowTitle from '@/components/ShowTitle'

const ocean = [
  { src: 'day.jpg', label: '晴昼' },
  { src: 'holo.jpeg', label: '虹彩' },
  { src: 'night.jpeg', label: '星夜' },
]
export default function HomePage() {
  const side: Side = useThemeStore((s) => s.theme)
  const active = useHomeActivity()
  const show = shows[side],
    autumn = side === 'autumn'
  const [scene, choose] = useState(2)
  return (
    <div className={'front ' + (autumn ? 'collage' : 'scene-' + scene)}>
      <div className="landscapes" aria-hidden="true">
        {autumn ? (
          <div className="landscape active" style={{ backgroundImage: 'url(' + cover(side) + ')' }} />
        ) : (
          ocean.map((s, i) => (
            <div
              className={`landscape scene-${i}${i === scene ? ' active' : ''}`}
              key={s.src}
              style={{ backgroundImage: 'url(/art/' + s.src + ')' }}
            >
              <div className="shade" />
              {i === 2 && <Scenery autumn={false} active={active && scene === i} />}
            </div>
          ))
        )}
      </div>
      {autumn && (
        <>
          <div className="shade" aria-hidden="true" />
          <Scenery autumn active={active} />
        </>
      )}
      <section className="hero">
        <div className="eventline">
          <span>SIDE {autumn ? 'A' : 'B'}</span>
          <i /> {show.year} {show.event}
        </div>
        <ShowTitle show={show} />
        <div className="actions">
          <Stage key={side} show={show} />
          <Link className="action secondary" to={'/live/' + show.id}>
            演出详情
            <ArrowUpRight size={17} />
          </Link>
        </div>
      </section>
      <div className="front-foot">
        <Lyrics key={side} side={side} active={active} />
        {!autumn && (
          <div className="scenes" role="group" aria-label="海岸场景">
            <span aria-live="polite">{ocean[scene].label}</span>
            {ocean.map((s, i) => (
              <button
                key={s.label}
                title={s.label}
                aria-label={s.label}
                aria-pressed={scene === i}
                onClick={() => choose(i)}
              >
                <img src={'/art/' + s.src} alt="" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
