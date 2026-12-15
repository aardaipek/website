'use client'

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
  const wide = path === '/' || path === '/cv' || pathname === '/en' || pathname === '/en/cv'
  const shell = wide
    ? 'w-full max-w-[1200px] mx-auto px-5 sm:px-6 lg:px-8'
    : 'w-full max-w-2xl mx-auto px-6'

  return (
    <>
      <Nav homeHref={homeHref} links={links} labels={labels} wide={wide} />
      <main id="main-content" tabIndex={-1} className={`flex-1 ${shell} ${wide ? 'py-8' : 'py-12'}`}>
        {children}
      </main>
      <Footer pages={footerPages} wide={wide} />
    </>
  )
}
