import { Leaf, MoonStar } from 'lucide-react'
import { useLayoutEffect, useRef } from 'react'
import { flushSync } from 'react-dom'
import { useMatch, useNavigate } from 'react-router-dom'
import { useThemeStore } from '@/store/themeStore'
import type { Side } from '@/data/shows'

export default function ThemeToggle() {
  const { theme, setTheme } = useThemeStore()
  const navigate = useNavigate()
  const detail = useMatch('/live/:side')
  const finish = useRef<() => void>()

  // BrowserRouter 会异步提交新页面，等旧路由退出再让浏览器抓取新画面。
  useLayoutEffect(() => {
    return () => {
      finish.current?.()
      finish.current = undefined
    }
  }, [detail?.pathname])

  function select(next: Side) {
    if (theme === next) return
    const target = '/live/' + next
    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (detail) navigate(target)
      else setTheme(next)
      return
    }
    document.startViewTransition(() => {
      if (!detail) return flushSync(() => setTheme(next))
      return new Promise<void>((resolve) => {
        finish.current?.()
        finish.current = resolve
        navigate(target)
      })
    })
  }
  return (
    <div className="switcher" role="group" aria-label="切换演出主题">
      <button
        aria-label="秋日"
        aria-pressed={theme === 'autumn'}
        title="A 面 · 国际文化节"
        onClick={() => select('autumn')}
      >
        <Leaf />
        秋日
      </button>
      <i />
      <button
        aria-label="星海"
        aria-pressed={theme === 'ocean'}
        title="B 面 · 新年音乐会"
        onClick={() => select('ocean')}
      >
        <MoonStar />
        星海
      </button>
    </div>
  )
}
