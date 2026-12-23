import { useEffect, useState } from 'react'

// 首页被挡住时，暂停画布与歌词，保留当前的阅读进度。
export function useHomeActivity() {
  const [covered, setCovered] = useState(document.hidden)
  useEffect(() => {
    const update = () =>
      setCovered(document.hidden || !!document.querySelector('.opening, .menu-open, dialog[open]'))
    const observer = new MutationObserver(update)
    observer.observe(document.querySelector('.home'), {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['open', 'aria-expanded'],
    })
    document.addEventListener('visibilitychange', update)
    update()
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [])
  return !covered
}
