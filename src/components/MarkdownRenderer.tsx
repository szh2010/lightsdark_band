import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { ArrowUpRight } from 'lucide-react'
import { photos } from '@/data/photos'
import { mediaUrl } from '@/lib/media'

function Rehearsal() {
  const [failed, setFailed] = useState(false)
  const photo = photos.find((p) => p.url === '/archive/rehearsal.webp')
  if (!photo || failed) return null
  return (
    <Link to="/gallery" className="band-photo" aria-label="查看乐队影像">
      <img src={mediaUrl(photo.url)} alt={photo.caption || '排练现场'} onError={() => setFailed(true)} />
      <span>
        {photo.caption}
        <ArrowUpRight size={17} />
      </span>
    </Link>
  )
}

export default function MarkdownRenderer({ contentPath }: { contentPath: string }) {
  const [content, setContent] = useState<string | null>(null)
  const [attempt, retry] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    fetch(contentPath, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok || response.headers.get('Content-Type')?.includes('text/html')) throw new Error()
        const text = await response.text()
        if (!controller.signal.aborted) setContent(text.replace(/\r\n/g, '\n'))
      })
      .catch(() => {
        if (!controller.signal.aborted) setContent('')
      })
    return () => controller.abort()
  }, [contentPath, attempt])
  if (content === null)
    return <div className="biography-placeholder" aria-busy="true" aria-label="载入乐队介绍" />
  if (!content.trim())
    return (
      <button
        className="retry"
        onClick={() => {
          setContent(null)
          retry((n) => n + 1)
        }}
      >
        重新加载乐队介绍
      </button>
    )
  const sections = content
    .replace(/^# [^\n]*\n/, '')
    .trim()
    .split(/(?=^## )/m)
  return (
    <div className="prose-custom">
      {sections.map((section, i) => (
        <section className={i === 0 ? 'bio-lead' : 'bio-row'} key={i}>
          <div>
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                a: ({ href, children }) =>
                  href?.startsWith('/') && !href.startsWith('//') ? (
                    <Link to={href}>{children}</Link>
                  ) : (
                    <a href={href}>{children}</a>
                  ),
              }}
            >
              {section}
            </ReactMarkdown>
          </div>
          {i === 0 && <Rehearsal />}
        </section>
      ))}
    </div>
  )
}
