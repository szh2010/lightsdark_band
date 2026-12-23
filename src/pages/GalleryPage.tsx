import PhotoViewer from '@/components/PhotoViewer'
import { photos } from '@/data/photos'
import { useShows } from '@/store/mediaStore'
const artwork = [
  { url: '/art/autumn.jpg', caption: '国际文化节 · 秋日手账' },
  { url: '/art/day.jpg', caption: '新年音乐会 · 海岸' },
  { url: '/art/holo.jpeg', caption: '新年音乐会 · 虹彩' },
  { url: '/art/night.jpeg', caption: '新年音乐会 · 星夜' },
]
export default function GalleryPage() {
  const shows = useShows()
  return (
    <div className="page">
      <div className="heading">
        <span>GALLERY</span>
        <h1>影像</h1>
      </div>
      {Object.values(shows).map((s) =>
        s.photos?.length ? (
          <PhotoViewer key={s.id} label={s.year + ' ' + s.event} items={s.photos} />
        ) : null,
      )}
      <PhotoViewer items={photos} label="排练与现场" />
      <PhotoViewer items={artwork} label="舞台背景" />
    </div>
  )
}
