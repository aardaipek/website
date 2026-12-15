import Image from 'next/image'
import type { CSSProperties } from 'react'
import styles from '@/app/[locale]/interior.module.css'

export type GalleryPhoto = {
  src: string
  width: number
  height: number
  alt: string
}

/**
 * Justified rows inside the page frame. Each photo keeps its ratio; a row shares one height.
 * View only: no click, no zoom, no lightbox (Arda, 2 Dec 2026).
 */
export function PhotoGallery({ photos }: { photos: GalleryPhoto[] }) {
  return (
    <ul role="list" className={styles.gallery}>
      {photos.map((photo, i) => {
        const ratio = photo.width / photo.height
        return (
          <li
            key={photo.src}
            className={styles.shot}
            style={{ '--ratio': ratio } as CSSProperties}
          >
            <div className={styles.shotFrame}>
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="(min-width: 1120px) 360px, (min-width: 700px) 280px, calc(100vw - 40px)"
                priority={i < 4}
                className={styles.shotImg}
              />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
