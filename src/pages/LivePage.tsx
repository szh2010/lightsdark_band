import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, ArrowRight } from 'lucide-react'
import type { Show } from '@/data/shows'
import { useShows } from '@/store/mediaStore'
import { songs } from '@/data/songs'
import { cover } from '@/lib/media'
import ShowTitle from '@/components/ShowTitle'
import Stage from '@/components/Stage'
import Ticket from '@/components/Ticket'
import PhotoViewer from '@/components/PhotoViewer'
import Media from '@/components/Media'

const eventsBySongId: Record<string, string> = {
  '1': '2024 国际文化节 / 十四岁生日 · 印刷集团工业基地',
  '2': '2025 中国文化节',
  '3': '2026 中国文化节',
  '4': '初三毕业典礼',
  '5': '初三毕业典礼',
}

function Artwork({ show, detail = false }: { show: Show; detail?: boolean }) {
  return (
    <div className={'artwork ' + show.id} style={{ backgroundImage: 'url(' + cover(show.id) + ')' }}>
      <div className="eventline">
        <span>SIDE {show.id === 'autumn' ? 'A' : 'B'}</span>
        <i /> {show.year} {show.event}
      </div>
      <ShowTitle show={show} as={detail ? 'h1' : 'h2'} />
      {detail ? (
        <div className="actions">
          <Stage show={show} />
          <Ticket show={show} />
        </div>
      ) : (
        <span className="explore">
          走进现场 <ArrowUpRight size={17} />
        </span>
      )}
    </div>
  )
}

export default function LivePage() {
  const shows = useShows()
  return (
    <div className="page">
      <div className="heading">
        <span>LIVE ARCHIVE</span>
        <h1>演出记录</h1>
      </div>
      <div className="posters">
        {Object.values(shows).map((show) => (
          <Link to={'/live/' + show.id} key={show.id}>
            <Artwork show={show} />
          </Link>
        ))}
      </div>
      {!!songs.length && (
        <section className="history">
          <h2>往期演出</h2>
          {songs.map((s, i) => (
            <div className="track" key={s.id}>
              <small>{String(i + 1).padStart(2, '0')}</small>
              <strong>{s.title}</strong>
              {eventsBySongId[s.id] && <span>{eventsBySongId[s.id]}</span>}
            </div>
          ))}
        </section>
      )}
    </div>
  )
}

export function ShowPage() {
  const { side } = useParams()
  const shows = useShows()
  if (side !== 'autumn' && side !== 'ocean') return <Navigate replace to="/live" />
  const show = shows[side]
  const other = shows[side === 'ocean' ? 'autumn' : 'ocean']
  const cast = show.credits?.filter((c) => c.name?.trim())
  return (
    <article className="page show">
      <Link className="back" to="/live">
        <ArrowLeft size={16} />
        全部演出
      </Link>
      <Artwork show={show} detail />
      <div className="show-body">
        {show.intro?.trim() && <p className="intro">{show.intro}</p>}
        {show.story?.trim() && (
          <section>
            <h2>演出手记</h2>
            <p className="story">{show.story}</p>
          </section>
        )}
        <Media show={show} />
        {!!show.photos?.length && <PhotoViewer items={show.photos} label="现场照片" />}
        {!!cast?.length && (
          <section>
            <h2>演职人员</h2>
            <div className="roster">
              {cast.map((c) => (
                <div key={c.name + c.role}>
                  <small>{c.role}</small>
                  <strong>{c.name}</strong>
                </div>
              ))}
            </div>
          </section>
        )}
        {show.thanks
          ?.filter((t) => t.names?.some((n) => n.trim()))
          .map((group) => (
            <section key={group.label}>
              <h2>{group.label}</h2>
              <div className="thanks">
                {group.names
                  .filter((n) => n.trim())
                  .map((n) => (
                    <span key={n}>{n}</span>
                  ))}
              </div>
            </section>
          ))}
        {show.endingTrack && (
          <section className="ending-track">
            <h2>片尾单曲</h2>
            <a href={show.endingTrack.url} target="_blank" rel="noopener noreferrer">
              <img
                src={show.endingTrack.cover}
                alt=""
                loading="lazy"
                onError={(event) => {
                  event.currentTarget.hidden = true
                }}
              />
              <span>
                <strong>{show.endingTrack.title}</strong>
                <small>{show.endingTrack.artist}</small>
                <span>
                  网易云音乐 <ArrowUpRight size={16} />
                </span>
              </span>
            </a>
          </section>
        )}
        <Link className="next-show" to={'/live/' + other.id}>
          <small>另一面 / {other.event}</small>
          <span className={other.id + '-name'}>{other.title}</span>
          <ArrowRight />
        </Link>
      </div>
    </article>
  )
}
