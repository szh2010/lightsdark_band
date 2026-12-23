import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { lazy, Suspense } from 'react'
const MarkdownRenderer = lazy(() => import('@/components/MarkdownRenderer'))

export default function AboutPage() {
  return (
    <article className="page about">
      <div className="heading">
        <span>ABOUT THE BAND</span>
        <h1>关于我们</h1>
      </div>
      <Suspense
        fallback={<div className="biography-placeholder" aria-busy="true" aria-label="载入乐队介绍" />}
      >
        <MarkdownRenderer contentPath="/content/band-info.md" />
      </Suspense>
      <div className="actions">
        <Link className="action primary" to="/live">
          演出记录
          <ArrowUpRight size={17} />
        </Link>
        <Link className="action secondary" to="/videos">
          关注乐队
          <ArrowUpRight size={17} />
        </Link>
      </div>
    </article>
  )
}
