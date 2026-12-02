import type { Locale } from '@/i18n/config'

/**
 * Photos shown on /photos, in display order. Files live in `public/photos/`.
 *
 * `width` / `height` are the file's pixel size (`sips -g pixelWidth -g pixelHeight <file>`);
 * the gallery uses them for the aspect ratio, so they must match the file.
 * `alt` is read by screen readers only, never shown. One string for both
 * languages, or `{ tr, en }`.
 *
 * While this list is empty the nav link is hidden and /photos returns 404.
 */
export type Photo = {
  src: string
  width: number
  height: number
  alt: string | Record<Locale, string>
}

export const photos: Photo[] = [
  {
    src: '/photos/sahil-siyah-beyaz.jpg',
    width: 2400,
    height: 2400,
    alt: { tr: 'Siyah beyaz sahil, kayalar ve iskele', en: 'Black and white shoreline with rocks and a pier' },
  },
  {
    src: '/photos/nehir-gun-batimi-1.jpg',
    width: 2400,
    height: 1800,
    alt: { tr: 'Nehir üzerinde gün batımı', en: 'Sunset over a river' },
  },
  {
    src: '/photos/merdiven-gun-batimi.jpg',
    width: 1800,
    height: 2400,
    alt: { tr: 'Arda, gün batımında taş merdivenlerde', en: 'Arda on stone steps at sunset' },
  },
  {
    src: '/photos/nehir-gun-batimi-2.jpg',
    width: 2400,
    height: 1800,
    alt: { tr: 'Nehrin üzerinde batan güneş', en: 'The sun setting over a river' },
  },
  {
    src: '/photos/deniz-gun-batimi.jpg',
    width: 2400,
    height: 1800,
    alt: { tr: 'Ağaçların arasından denizde gün batımı', en: 'Sunset over the sea through trees' },
  },
  {
    src: '/photos/pagoda.jpg',
    width: 1800,
    height: 2400,
    alt: { tr: 'Kırmızı bir pagoda', en: 'A red pagoda' },
  },
  {
    src: '/photos/gokkusagi.jpg',
    width: 1800,
    height: 2400,
    alt: { tr: 'Ağaçların üzerinde gökkuşağı', en: 'A rainbow over the trees' },
  },
  {
    src: '/photos/tapinak.jpg',
    width: 2400,
    height: 1800,
    alt: { tr: 'Taş fenerli küçük bir tapınak', en: 'A small shrine with stone lanterns' },
  },
  {
    src: '/photos/sahil-ogleden-sonra.jpg',
    width: 2400,
    height: 1800,
    alt: { tr: 'Kayalıklardan denize ve kıyıdaki binalara bakış', en: 'The sea and the buildings on the shore, seen from the rocks' },
  },
  {
    src: '/photos/bisiklet.jpg',
    width: 2400,
    height: 1800,
    alt: { tr: 'Arda’nın yol bisikleti', en: 'Arda’s road bike' },
  },
]

export function photoAlt(photo: Photo, locale: Locale): string {
  return typeof photo.alt === 'string' ? photo.alt : photo.alt[locale]
}
