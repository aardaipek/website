import Link from 'next/link'

const footerLinks = [
  { name: 'GitHub', href: 'https://github.com/aardaipek' },
  { name: 'LinkedIn', href: 'https://linkedin.com/in/ardaipek' },
  { name: 'X', href: 'https://twitter.com/aardaipek' },
]

/** Site pages kept out of the top menu (Bookshelf, Resources), already localized. */
type Props = { pages: { href: string; label: string }[]; showSocialLinks: boolean }

export function Footer({ pages, showSocialLinks }: Props) {
  return (
    <footer className="w-full max-w-[1200px] mx-auto px-5 py-8 min-[700px]:px-6 min-[1120px]:px-8">
      <div className="border-t border-stone-200 dark:border-stone-800 pt-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-sm text-stone-600 dark:text-stone-400">
          <p>Arda Ipek</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {pages.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="hover:text-stone-900 dark:hover:text-stone-100 transition-colors"
              >
                {label}
              </Link>
            ))}
            {showSocialLinks && footerLinks.map(({ name, href }) => (
              <a
                key={name}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-stone-900 dark:hover:text-stone-100 transition-colors"
              >
                {name}
              </a>
            ))}
          </div>
          <p>🤍 Sumy</p>
        </div>
      </div>
    </footer>
  )
}
