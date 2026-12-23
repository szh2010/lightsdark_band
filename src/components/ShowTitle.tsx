import type { Show } from '@/data/shows'

// Each headline takes its type and treatment from the opening slide, not the pre-show slide.
export default function ShowTitle({ show, as: Tag = 'h1' }: { show: Show; as?: 'h1' | 'h2' | 'span' }) {
  const words = show.title.split(' in ')
  return (
    <Tag className={'song-title ' + show.id + '-title'}>
      {show.id === 'autumn' && words.length === 2 ? (
        <>
          <span>{words[0]}</span> <span>in {words[1]}</span>
        </>
      ) : (
        show.title
      )}
    </Tag>
  )
}
