'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  localeLabels,
  localizePath,
  locales,
  splitLocale,
} from '@/i18n/config'

export function LanguageSwitch({ label }: { label: string }) {
  const { locale: current, path } = splitLocale(usePathname())

  // Each link is a 44px-tall hit area; the visible pill stays 28px.
  return (
    <div
      role="group"
      aria-label={label}
      className="relative inline-flex items-center before:absolute before:inset-x-0 before:inset-y-2 before:rounded-full before:border before:border-stone-200 dark:before:border-stone-800 before:bg-stone-100/70 dark:before:bg-stone-900/70"
    >
      {locales.map((locale) => (
        <Link
          key={locale}
          href={localizePath(locale, path)}
          hrefLang={locale}
          aria-current={locale === current ? 'true' : undefined}
          className="group relative flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-700 dark:focus-visible:outline-amber-500 focus-visible:-outline-offset-2 md:w-9"
        >
          <span
            className={`flex h-6 w-10 items-center justify-center rounded-full text-[11px] font-medium tracking-wide transition-colors md:w-8 ${
              locale === current
                ? 'bg-white text-stone-900 shadow-sm dark:bg-stone-700 dark:text-stone-100'
                : 'text-stone-600 group-hover:text-stone-900 dark:text-stone-400 dark:group-hover:text-stone-100'
            }`}
          >
            {localeLabels[locale]}
          </span>
        </Link>
      ))}
    </div>
  )
}
