export interface Photo {
  url: string
  fallbackUrl?: string
  caption?: string
}

export const photos: Photo[] = [
  {
    url: '/archive/rehearsal.webp',
    caption: '第一次闭幕式准备',
  },
  {
    url: '/archive/choir.webp',
    caption: '合唱教室排练',
  },
  {
    url: '/archive/summer.webp',
    caption: '回不去的夏天',
  },
  {
    url: '/archive/beach.webp',
    caption: '想去海边',
  },
]
