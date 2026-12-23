import { Menu, X } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import { siteConfig } from '@/data/site'
import { useThemeStore } from '@/store/themeStore'
import ThemeToggle from './ThemeToggle'
import '@/navigation.css'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const links = useRef<HTMLElement>(null)
  const { key } = useLocation()
  const theme = useThemeStore((s) => s.theme)

  function dismiss() {
    setOpen(false)
    trigger.current?.focus({ preventScroll: true })
  }

  useLayoutEffect(() => setOpen(false), [key, theme])
  useLayoutEffect(() => {
    if (!open) return
    const menu = links.current
    const current =
      menu.querySelector<HTMLAnchorElement>('a[aria-current="page"]') || menu.querySelector('a')
    current?.focus()

    const mobile = matchMedia('(max-width: 870px)')
    const close = () => setOpen(false)
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismiss()
    }
    mobile.addEventListener('change', close)
    window.addEventListener('keydown', escape)
    return () => {
      mobile.removeEventListener('change', close)
      window.removeEventListener('keydown', escape)
    }
  }, [open])

  return (
    <header
      className={'masthead' + (open ? ' menu-open' : '')}
      onBlur={(e) => {
        if (open && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
    >
      <Link className="brand" to="/" aria-label="暗夜星空乐队首页" onClick={() => setOpen(false)}>
        <svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">
          <path d="M32 1Q34 28 53 32Q34 35 32 63Q30 35 11 32Q30 29 32 1" />
          <path d="M15 9Q15 15 20 16Q15 16 15 23Q14 16 9 16Q14 15 15 9" />
          <ellipse
            cx="32"
            cy="32"
            rx="34"
            ry="8.8"
            transform="rotate(-31 32 32)"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.65"
          />
          <circle cx="51" cy="44" r="1.55" />
        </svg>
        <span>
          {siteConfig.bandName}
          <small>{siteConfig.bandNameEn}</small>
        </span>
      </Link>
      <nav id="navigation" ref={links} aria-label="主导航">
        {siteConfig.navItems.map(({ label, path }) => (
          <NavLink key={path} to={path} onClick={() => setOpen(false)}>
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="nav-tools">
        <ThemeToggle />
        <button
          ref={trigger}
          className="mobile-nav"
          onClick={() => setOpen(!open)}
          aria-label={open ? '收起导航' : '展开导航'}
          aria-expanded={open}
          aria-controls="navigation"
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && <button className="dismiss" tabIndex={-1} aria-label="关闭菜单" onClick={dismiss} />}
    </header>
  )
}
