import { create } from 'zustand'
import { shows, type Show } from '@/data/shows'
import { mediaUrl } from '@/lib/media'

// Watch links point to a platform page. Unlike files in public/, a missing
// protocol must never turn a typo into a local route.
export function externalUrl(value?: string) {
  const text = value?.trim()
  if (!text || !/^https?:\/\/[^/\\?#]/i.test(text) || /[\s\\]/.test(text)) return ''
  try {
    const url = new URL(text)
    return url.hostname ? url.href : ''
  } catch {
    return ''
  }
}

// This small, public file can be edited on a static host after the build.
function mergeMedia(show: Show, raw: unknown): Show {
  if (!raw || typeof raw !== 'object') return show
  const info = raw as Record<string, unknown>
  const updated = { ...show }
  for (const field of ['video', 'audio'] as const) {
    const value = info[field]
    if (typeof value === 'string' && value.trim()) updated[field] = mediaUrl(value)
  }
  if (typeof info.watchUrl === 'string') updated.watchUrl = externalUrl(info.watchUrl)
  if (typeof info.story === 'string' && info.story.trim()) updated.story = info.story.trim()
  if (Array.isArray(info.photos)) {
    const photos = info.photos.flatMap((entry) => {
      const url = typeof entry === 'string' ? entry : entry?.url
      if (typeof url !== 'string' || !mediaUrl(url)) return []
      return [
        {
          url: mediaUrl(url),
          caption: typeof entry?.caption === 'string' ? entry.caption.trim() : undefined,
        },
      ]
    })
    if (photos.length) updated.photos = photos
  }
  return updated
}

export const useShows = create<typeof shows>(() => shows)

export async function loadMedia() {
  try {
    const response = await fetch('/content/media.json', { cache: 'no-cache' })
    if (!response.ok) return
    const data = await response.json()
    useShows.setState({
      ocean: mergeMedia(shows.ocean, data?.ocean),
      autumn: mergeMedia(shows.autumn, data?.autumn),
    })
  } catch {
    // The show archive remains available when a media manifest is missing or invalid.
    console.warn('无法读取 content/media.json，已保留演出基本信息。')
  }
}
