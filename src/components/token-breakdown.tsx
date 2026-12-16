'use client'

import { useEffect, useId, useRef, useState, type ReactNode } from 'react'

type Props = {
  /** Visible trigger content (value and label). */
  children: ReactNode
  /** Per-tool figures shown in the popover. */
  rows: { name: string; value: string }[]
  /** Accessible name for the popover, e.g. "Tokens by tool". */
  label: string
}

/** A small keyboard- and touch-accessible popover: click or Enter toggles, Escape and outside click close. */
export function TokenBreakdown({ children, rows, label }: Props) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLSpanElement>(null)
  const panelId = useId()

  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <span ref={root} className="relative inline-block">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex min-h-[44px] -my-2.5 py-2.5 items-baseline gap-2 underline decoration-stone-400 decoration-dotted underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-700 dark:decoration-stone-500 dark:focus-visible:outline-amber-400"
      >
        {children}
      </button>
      <span
        id={panelId}
        role="group"
        aria-label={label}
        hidden={!open}
        className="absolute left-0 top-full z-10 mt-2 min-w-40 rounded-md border border-stone-300 bg-white p-3 text-xs shadow-sm dark:border-stone-700 dark:bg-stone-900"
      >
        {rows.map((row) => (
          <span key={row.name} className="flex justify-between gap-4 py-0.5 tabular-nums">
            <span className="text-stone-600 dark:text-stone-400">{row.name}</span>
            <span className="text-stone-900 dark:text-stone-100">{row.value}</span>
          </span>
        ))}
      </span>
    </span>
  )
}
