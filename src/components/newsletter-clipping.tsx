import Image from 'next/image'
import type { Dictionary } from '@/i18n/dictionaries'
import { EditionCountdown } from '@/components/edition-countdown'

/** Substack publication that owns the subscriber list. */
const SUBSCRIBE_URL = 'https://bultenvedefter.substack.com/subscribe'

/**
 * The photograph that carries the card: Arda's own frame of a remote-work day.
 * The laptop screen is blurred in the file. Swap the file here when a newer one is chosen.
 */
const PHOTO = { src: '/photos/uzaktan-calisma.jpg', width: 1800, height: 2400, position: 'object-center' }

type Props = {
  t: Dictionary['newsletter']
  /**
   * `margin`: sits in the empty right margin beside the home intro on xl screens and scrolls with the page.
   * `inline`: in the page flow on narrower screens, small photo beside the title.
   */
  variant: 'margin' | 'inline'
  className?: string
}

/**
 * Newsletter signup for Bülten & Defter, carried by a real photograph.
 * Plain GET form: Substack receives `?email=` prefilled and the reader confirms there,
 * so the list stays on Substack and the page needs no client JavaScript.
 */
export function NewsletterClipping({ t, variant, className = '' }: Props) {
  const inputId = `newsletter-email-${variant}`
  const titleId = `${inputId}-title`
  const isMargin = variant === 'margin'

  const photo = (
    <figure
      className={`m-0 overflow-hidden rounded-md bg-stone-200 dark:bg-stone-800 ${
        isMargin ? 'h-80' : 'h-36 self-end'
      }`}
    >
      <Image
        src={PHOTO.src}
        alt=""
        width={PHOTO.width}
        height={PHOTO.height}
        sizes={isMargin ? '256px' : '112px'}
        className={`h-full w-full object-cover ${PHOTO.position}`}
      />
    </figure>
  )

  const form = (
    <form
      action={SUBSCRIBE_URL}
      method="get"
      target="_blank"
      className={isMargin ? 'mt-4 grid gap-2' : 'col-span-2 mt-4 flex gap-2'}
    >
      <label htmlFor={inputId} className="sr-only">
        {t.emailLabel}
      </label>
      <input
        id={inputId}
        name="email"
        type="email"
        required
        autoComplete="email"
        inputMode="email"
        placeholder={t.placeholder}
        className="min-w-0 flex-1 rounded-md border border-stone-300 bg-white px-3 py-2.5 text-[15px] text-stone-900 placeholder:text-stone-500 focus-visible:border-amber-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700/30 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 dark:focus-visible:border-amber-500"
      />
      <button
        type="submit"
        className="rounded-md bg-stone-900 px-4 py-2.5 text-[15px] font-semibold text-stone-50 transition-colors hover:bg-amber-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2 focus-visible:ring-offset-stone-50 motion-reduce:transition-none dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-amber-500 dark:focus-visible:ring-offset-stone-950"
      >
        {t.submit}
      </button>
    </form>
  )

  const text = (
    <div className={isMargin ? 'mt-4' : 'self-end'}>
      <h2 id={titleId} className="type-title text-[1.75rem] leading-tight text-stone-900 dark:text-stone-100">
        {t.title}
      </h2>
      <p className="mt-1.5 text-[15px] leading-relaxed text-stone-600 dark:text-stone-400">{t.body}</p>
      {t.countdown ? (
        <EditionCountdown
          template={t.countdown}
          className="mt-1.5 text-[15px] leading-relaxed text-stone-600 dark:text-stone-400"
        />
      ) : null}
    </div>
  )

  return (
    <aside
      aria-labelledby={titleId}
      className={
        isMargin
          ? `w-56 2xl:w-64 ${className}`
          : `grid grid-cols-[112px_minmax(0,1fr)] gap-x-4 ${className}`
      }
    >
      {photo}
      {text}
      {form}
    </aside>
  )
}
