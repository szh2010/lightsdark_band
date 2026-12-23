import { Link, Outlet, useLocation, useMatch } from 'react-router-dom'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import { siteConfig } from '@/data/site'
import { useThemeStore } from '@/store/themeStore'
import { shows } from '@/data/shows'
import Navbar from './Navbar'

function Opening() {
  const [show, setShow] = useState(() => {
    try {
      return (
        !localStorage.getItem('lightsdark-intro') && !matchMedia('(prefers-reduced-motion: reduce)').matches
      )
    } catch {
      return false
    }
  })
  useEffect(() => {
    if (!show) return
    try {
      localStorage.setItem('lightsdark-intro', 'yes')
    } catch {
      /* optional */
    }
    const end = () => setShow(false)
    const timer = setTimeout(end, 2250)
    window.addEventListener('keydown', end)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('keydown', end)
    }
  }, [show])
  return show ? (
    <button className="opening" onClick={() => setShow(false)} aria-label="跳过开场">
      <span>Hi!</span>
      <span>We're Lightsdark</span>
      <small>跳过开场 →</small>
    </button>
  ) : null
}

export default function Layout() {
  const { pathname, key } = useLocation()
  const path = pathname.replace(/\/+$/, '').toLowerCase() || '/'
  const home = path === '/'
  const side = useMatch('/live/:side')?.params.side
  const main = useRef<HTMLElement>(null)
  const lastKey = useRef(key)
  const setTheme = useThemeStore((s) => s.setTheme)
  useLayoutEffect(() => {
    const show = side === 'autumn' || side === 'ocean' ? shows[side] : undefined
    if (show) setTheme(show.id)
    document.title =
      (show?.title || siteConfig.navItems.find((n) => n.path === path)?.label || '首页') +
      ' · ' + siteConfig.bandName + ' ' + siteConfig.bandNameEn
    window.scrollTo(0, 0)
    if (lastKey.current !== key) {
      lastKey.current = key
      main.current?.focus({ preventScroll: true })
    }
  }, [path, key, side, setTheme])

  function returnToTop() {
    document.querySelector<HTMLElement>('.masthead .brand')?.focus({ preventScroll: true })
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' })
  }

  return (
    <div className={home ? 'shell home' : 'shell inner'}>
      <svg aria-hidden="true" width="0" height="0" style={{ position: 'absolute' }}>
        <defs>
          <filter id="ink" x="-60%" y="-120%" width="220%" height="340%" colorInterpolationFilters="sRGB">
            <feMorphology in="SourceGraphic" operator="erode" radius="0.32" />
          </filter>
          <filter
            id="ink-small"
            x="-60%"
            y="-120%"
            width="220%"
            height="340%"
            colorInterpolationFilters="sRGB"
          >
            <feMorphology in="SourceGraphic" operator="erode" radius="0.1" />
          </filter>
        </defs>
      </svg>
      <a
        className="skip-navigation"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault()
          main.current?.focus()
        }}
      >
        跳到主要内容
      </a>
      <Navbar />
      <main id="main-content" key={pathname} ref={main} tabIndex={-1}>
        <Outlet />
      </main>
      {!home && (
        <footer>
          <Link to="/">✦ LIGHTSDARK BAND</Link>
          <span>{siteConfig.slogan}</span>
          <button onClick={returnToTop}>
            回到顶部 <ArrowUp size={15} />
          </button>
        </footer>
      )}

      {home && <Opening />}
    </div>
  )
}
