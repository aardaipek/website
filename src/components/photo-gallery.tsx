import Image from 'next/image'
import type { CSSProperties } from 'react'

export type GalleryPhoto = {
  src: string
  width: number
  height: number
  alt: string
}

/** Row heights per breakpoint; rows grow from here until they fill the width. */
const ROW_PX = { base: 136, sm: 176, md: 224, lg: 272 }
const PLATE_MAX_PX = 1152

/**
 * The gallery steps out of the 2xl text column to 72rem. Margins instead of a
 * transform, so nothing inside gets a new containing block. 3rem keeps a
 * gutter on both sides even with a classic 17px scrollbar.
 */
const plateStyle: CSSProperties = {
  width: 'min(72rem, 100vw - 3rem)',
  marginLeft: 'calc(50% - min(36rem, 50vw - 1.5rem))',
}

function px(n: number) {
  return `${Math.round(n)}px`
}

/** Rough rendered width per breakpoint, so the browser picks a sensible file. */
function thumbSizes(ratio: number) {
  const at = (row: number, max: number) => px(Math.min(max, ratio * row * 1.4))
  return [
    `(min-width: 1024px) ${at(ROW_PX.lg, PLATE_MAX_PX)}`,
    `(min-width: 768px) ${at(ROW_PX.md, 720)}`,
    `(min-width: 640px) ${at(ROW_PX.sm, 592)}`,
    at(ROW_PX.base, 400),
  ].join(', ')
}

/**
 * Photos in justified rows: each keeps its own aspect ratio, a row shares one height.
 * View only: no click, no zoom, no lightbox (Arda, 2 Dec 2026). Server component, no client JS.
 */
export function PhotoGallery({ photos }: { photos: GalleryPhoto[] }) {
  return (
    <ul
      role="list"
      style={plateStyle}
      className="flex flex-wrap gap-1.5 md:gap-2 [--row:136px] sm:[--row:176px] md:[--row:224px] lg:[--row:272px] after:content-[''] after:[flex-grow:999999]"
    >
      {photos.map((photo, i) => {
        const ratio = photo.width / photo.height
        return (
          <li
            key={photo.src}
            style={{
              flexGrow: ratio,
              flexBasis: `calc(var(--row) * ${ratio})`,
              // A photo left alone on a row stops at 2.6x the row height.
              maxWidth: `calc(var(--row) * ${ratio} * 2.6)`,
            }}
          >
            <div
              style={{ paddingBottom: `${100 / ratio}%` }}
              className="relative bg-stone-200 dark:bg-stone-800"
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes={thumbSizes(ratio)}
                priority={i < 4}
                className="object-cover"
              />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
