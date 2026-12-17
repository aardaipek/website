'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { ThemeToggle } from './theme-toggle'
import { LanguageSwitch } from './language-switch'

type Props = {
  homeHref: string
  links: { href: string; label: string }[]
  labels: { toggleMenu: string; toggleTheme: string; language: string }
}

export function Nav({ homeHref, links, labels }: Props) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      toggleRef.current?.focus()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  const linkClass = (href: string) =>
    `transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-700 dark:focus-visible:outline-amber-500 focus-visible:outline-offset-2 ${
      pathname === href || (href !== homeHref && pathname.startsWith(href + '/'))
        ? 'text-stone-900 dark:text-stone-100'
        : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
    }`

  return (
    <nav className="w-full max-w-[1200px] mx-auto px-5 pt-8 min-[700px]:px-6 min-[1120px]:px-8">
      <div className="flex items-center justify-between">
        <Link
          href={homeHref}
          className="shrink-0 whitespace-nowrap type-title text-xl text-stone-900 dark:text-stone-100 hover:text-amber-700 dark:hover:text-amber-500 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-700 dark:focus-visible:outline-amber-500 focus-visible:outline-offset-2"
        >
          arda ipek
        </Link>

        {/* Desktop */}
        <div className="hidden min-w-0 md:flex items-center ml-4">
          <div className="flex flex-wrap justify-end items-center gap-x-4 gap-y-2">
            {links.map(({ href, label }) => (
              <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className={`whitespace-nowrap text-sm font-medium ${linkClass(href)}`}>
                {label}
              </Link>
            ))}
          </div>
          {/* Controls sit apart from the links so they read as settings, not pages. */}
          <div className="flex items-center ml-3 pl-2 border-l border-stone-200 dark:border-stone-800">
            <LanguageSwitch label={labels.language} />
            <ThemeToggle label={labels.toggleTheme} />
          </div>
        </div>

        {/* Mobile toggle */}
        <div className="-mr-3 flex items-center md:hidden">
          <LanguageSwitch label={labels.language} />
          <ThemeToggle label={labels.toggleTheme} />
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-700 dark:focus-visible:outline-amber-500 focus-visible:-outline-offset-2"
            aria-label={labels.toggleMenu}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            <svg
              aria-hidden="true"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {open ? (
                <>
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </>
              ) : (
                <>
                  <line x1="4" y1="8" x2="20" y2="8" />
                  <line x1="4" y1="16" x2="20" y2="16" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        hidden={!open}
        className="md:hidden mt-4 pb-2 border-t border-stone-200 dark:border-stone-800 pt-2"
      >
        <div className="flex flex-col">
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              onClick={() => setOpen(false)}
              className={`flex min-h-11 items-center whitespace-nowrap text-sm font-medium ${linkClass(href)}`}
            >
              {label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  )
}
