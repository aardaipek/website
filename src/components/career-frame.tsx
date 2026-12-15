'use client'

import { useEffect, useState, type ReactNode } from 'react'
import styles from '@/app/[locale]/career.module.css'

export type CareerSlots = {
  receipts: ReactNode
  projects: ReactNode
  career: ReactNode
  writing: ReactNode
  usage: ReactNode
  runs: ReactNode
  quality: ReactNode
  galata: ReactNode
  newsletter: ReactNode
  photos: ReactNode
}

/** Phone DOM order matches the stacked layout so keyboard focus follows the screen. */
const phoneOrder: (keyof CareerSlots)[] = [
  'receipts',
  'projects',
  'career',
  'quality',
  'galata',
  'runs',
  'usage',
  'writing',
  'newsletter',
  'photos',
]

export function CareerFrame({ slots }: { slots: CareerSlots }) {
  const [phone, setPhone] = useState(false)

  useEffect(() => {
    const query = window.matchMedia('(max-width: 699px)')
    const apply = () => setPhone(query.matches)
    apply()
    query.addEventListener('change', apply)
    return () => query.removeEventListener('change', apply)
  }, [])

  if (phone) {
    return (
      <div className={styles.stack} data-layout="phone">
        {phoneOrder.map((key) => (
          <div key={key}>{slots[key]}</div>
        ))}
      </div>
    )
  }

  return (
    <div className={styles.grid} data-layout="desktop">
      <div className={styles.center}>
        {slots.receipts}
        {slots.projects}
        {slots.career}
        {slots.writing}
      </div>
      <div className={styles.left}>
        {slots.usage}
        {slots.runs}
      </div>
      <div className={styles.right}>
        {slots.quality}
        {slots.galata}
        {slots.newsletter}
        {slots.photos}
      </div>
    </div>
  )
}
