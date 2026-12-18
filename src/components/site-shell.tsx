'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import { splitLocale } from '@/i18n/config'
import { Footer } from './footer'
import { Nav } from './nav'

type LinkItem = { href: string; label: string }

export function SiteShell({
  children,
  homeHref,
  links,
  footerPages,
  labels,
}: {
  children: React.ReactNode
  homeHref: string
  links: LinkItem[]
  footerPages: LinkItem[]
  labels: { toggleMenu: string; toggleTheme: string; language: string }
}) {
  const pathname = usePathname() || '/'
  const { path } = splitLocale(pathname)
  const shell = 'w-full max-w-[1200px] mx-auto px-5 min-[700px]:px-6 min-[1120px]:px-8'
  const landed = useRef(true)

  useEffect(() => {
    if (landed.current) {
      landed.current = false
      return
    }
    if (path === '/' || path === '/cv') return
    const title = document.getElementById('page-title')
    if (title instanceof HTMLElement) title.focus({ preventScroll: true })
  }, [pathname, path])

  return (
    <>
      <Nav homeHref={homeHref} links={links} labels={labels} />
      <main id="main-content" tabIndex={-1} className={`flex-1 min-w-0 ${shell} py-8`}>
        {children}
      </main>
      <Footer pages={footerPages} showSocialLinks={path !== '/cv'} />
    </>
  )
}
