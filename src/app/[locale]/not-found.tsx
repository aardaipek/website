'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Interior, PageTitle } from '@/components/interior-frame'
import { localizePath, splitLocale } from '@/i18n/config'
import styles from './interior.module.css'

// not-found.tsx receives no params, so the locale comes from the URL.
const copy = {
  en: { message: 'This page doesn’t exist.', back: 'Back home' },
  tr: { message: 'Bu sayfa mevcut değil.', back: 'Ana sayfaya dön' },
}

export default function NotFound() {
  const { locale } = splitLocale(usePathname())
  const { message, back } = copy[locale]

  return (
    <Interior template="not-found">
      <div className={styles.miss}>
        <PageTitle>404</PageTitle>
        <p className={styles.lede}>{message}</p>
        <Link href={localizePath(locale, '/')} className={styles.back}>
          ← {back}
        </Link>
      </div>
    </Interior>
  )
}
