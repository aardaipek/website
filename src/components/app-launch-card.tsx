import Image, { type StaticImageData } from 'next/image'
import type { Locale } from '@/i18n/config'
import styles from '@/app/[locale]/career.module.css'

export function AppLaunchCard({
  locale,
  href,
  name,
  platform,
  image,
  variant,
}: {
  locale: Locale
  href: string
  name: string
  platform: string
  image: StaticImageData
  variant: 'galata' | 'receipts'
}) {
  const variantClass = variant === 'galata' ? styles.launchGalata : styles.launchReceipts
  const imageClass = variant === 'galata' ? styles.launchGalataImg : styles.launchReceiptsImg

  return (
    <a
      className={`${styles.launch} ${variantClass}`}
      data-product={variant}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    >
      <Image className={imageClass} src={image} alt="" sizes="240px" />
      <span className={styles.launchCopy}>
        <span className={styles.launchName}>{name}</span>
        <small>{platform}</small>
      </span>
      <span className={styles.launchArrow} aria-hidden="true">
        ↗
      </span>
      <span className={styles.srOnly}>{locale === 'tr' ? '(yeni sekmede açılır)' : '(opens in a new tab)'}</span>
    </a>
  )
}
