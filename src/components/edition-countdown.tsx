'use client'

import { useEffect, useState } from 'react'

/** English edition launch, Istanbul midnight. */
const LAUNCH = Date.parse('2027-01-01T00:00:00+03:00')
const DAY = 24 * 60 * 60 * 1000

type Props = {
  /** `{days}` is replaced with the number of days left. */
  template: string
  className?: string
}

/**
 * Days until the English edition. Rendered on the client so a statically built page
 * never shows a stale count; renders nothing once the date has passed.
 */
export function EditionCountdown({ template, className = '' }: Props) {
  const [days, setDays] = useState<number | null>(null)

  useEffect(() => {
    // Whole days left; the last day still reads "1".
    const update = () => {
      const left = LAUNCH - Date.now()
      setDays(left > 0 ? Math.max(1, Math.floor(left / DAY)) : 0)
    }
    update()
    const timer = setInterval(update, 60 * 60 * 1000)
    return () => clearInterval(timer)
  }, [])

  if (days === null || days <= 0) return null

  return <p className={className}>{template.replace('{days}', String(days))}</p>
}
