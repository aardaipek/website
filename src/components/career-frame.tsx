'use client'

import { useEffect, useState, type ReactNode } from 'react'
import styles from '@/app/[locale]/career.module.css'

export type CareerSlots = {
  showcase: ReactNode
  writing: ReactNode
  investing: ReactNode
  career: ReactNode
  usage: ReactNode
  runs: ReactNode
  quality: ReactNode
  newsletter: ReactNode
  apps: ReactNode
  photos: ReactNode
}

/** Phone DOM order matches the stacked layout so keyboard focus follows the screen. */
const phoneOrder: (keyof CareerSlots)[] = [
  'showcase',
  'newsletter',
  'apps',
  'writing',
  'investing',
  'career',
  'runs',
  'usage',
  'quality',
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
        {slots.showcase}
        {slots.writing}
        {slots.investing}
        {slots.career}
      </div>
      <div className={styles.left}>
        {slots.usage}
        {slots.runs}
        {slots.quality}
      </div>
      <div className={styles.right}>
        {slots.newsletter}
        {slots.apps}
        {slots.photos}
      </div>
    </div>
  )
}
