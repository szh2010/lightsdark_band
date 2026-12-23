import { ArrowUpRight, Download, ScanLine, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { videoPageData } from '@/data/videos'
import { externalUrl, useShows } from '@/store/mediaStore'
import { mediaUrl, cover } from '@/lib/media'
import Stage from '@/components/Stage'
import Media from '@/components/Media'

function Channel({ data, title }: { data: typeof videoPageData.wechatChannel; title: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [ready, loaded] = useState(false)
  const src = mediaUrl(data?.qrCodeUrl)
  if (!src) return null
  return (
    <div className="channel" hidden={!ready}>
      <button aria-label={'放大' + title + '二维码'} onClick={() => dialog.current?.showModal()}>
        <img onLoad={() => loaded(true)} onError={() => loaded(false)} src={src} alt={title + '二维码'} />
        <span className="channel-text">
          <b>{title}</b>
          <strong>{data.name}</strong>
          <span>
            <ScanLine size={15} />
            查看二维码
          </span>
        </span>
      </button>
      <dialog
        className="qr-dialog"
        ref={dialog}
        aria-label={title + '二维码'}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close()
        }}
      >
        <div>
          <button className="circle" aria-label="关闭二维码" onClick={() => dialog.current.close()}>
            <X />
          </button>
          <h3>{title}</h3>
          <img src={src} alt={title + '二维码'} />
          <p>{data.description}</p>
          <a
            className="action primary"
            href={src}
            download={'Lightsdark-' + title + '.webp'}
            target="_blank"
            rel="noreferrer"
          >
            <Download size={16} />
            保存二维码
          </a>
        </div>
      </dialog>
    </div>
  )
}

function Downloads() {
  const groups = new Map<string, { platform: string; tracks: Set<string> }>()
  for (const item of videoPageData.downloads || []) {
    for (const link of item.links || []) {
      const url = externalUrl(link.url)
      if (!url) continue
      const group = groups.get(url) ?? { platform: link.platform, tracks: new Set<string>() }
      group.tracks.add(item.label)
      groups.set(url, group)
    }
  }
  return groups.size ? (
    <section className="downloads">
      <h2>往期演出下载</h2>
      {Array.from(groups, ([url, group]) => (
        <div key={url}>
          <ul>
            {Array.from(group.tracks, (t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <a href={url} className="action secondary" rel="noreferrer" target="_blank">
            {group.platform} <ArrowUpRight size={16} />
          </a>
        </div>
      ))}
    </section>
  ) : null
}

export default function VideosPage() {
  const shows = useShows()
  const { wechatChannel, neteaseChannel } = videoPageData
  return (
    <div className="page music">
      <div className="heading">
        <span>MUSIC & VIDEO</span>
        <h1>音乐与视频</h1>
      </div>
      {Object.values(shows).map((show) => (
        <Media key={show.id} show={show} compact />
      ))}
      <section className="replays" aria-label="舞台重现">
        {Object.values(shows)
          .filter((s) => mediaUrl(s.stage))
          .map((show) => (
            <div className="replay-row" key={show.id}>
              <img src={cover(show.id)} alt="" />
              <div>
                <small>
                  {show.year} · {show.event}
                </small>
                <strong className={show.id + '-name'}>{show.title}</strong>
              </div>
              <Stage show={show} />
            </div>
          ))}
      </section>
      <section className="channels">
        <h2>关注乐队</h2>
        <Channel title="微信视频号" data={wechatChannel} />
        <Channel title="网易云音乐" data={neteaseChannel} />
      </section>
      <Downloads />
    </div>
  )
}
