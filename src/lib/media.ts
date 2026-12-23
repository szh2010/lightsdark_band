// The same path convention works on every route, including /live/ocean.
export function mediaUrl(value?: string) {
  const url = value?.trim()
  if (!url) return ''
  if (/^(https?:\/\/|\/)/i.test(url)) return url
  if (/^[a-z][\w+.-]*:/i.test(url)) return ''
  return '/' + url.replace(/^\.\//, '')
}

export function cover(id: string) {
  return id === 'autumn' ? '/art/autumn.jpg' : '/art/night.jpeg'
}
