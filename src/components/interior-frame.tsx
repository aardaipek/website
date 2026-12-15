import type { ReactNode } from 'react'
import styles from '@/app/[locale]/interior.module.css'

export function Interior({
  template,
  children,
}: {
  template: string
  children: ReactNode
}) {
  return (
    <div className={styles.page} data-template={template}>
      {children}
    </div>
  )
}

export function PageTitle({
  children,
  lang,
}: {
  children: ReactNode
  lang?: string
}) {
  return (
    <h1 id="page-title" tabIndex={-1} lang={lang}>
      {children}
    </h1>
  )
}

export function IndexGroup({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <section className={styles.group}>
      <h2 className={styles.label}>{label}</h2>
      <div className={styles.rows}>{children}</div>
    </section>
  )
}

export function Busy({ children }: { children: ReactNode }) {
  return (
    <p className={styles.busy} role="status" aria-busy="true">
      {children}
    </p>
  )
}

export function LoadError({
  message,
  retry,
  href,
}: {
  message: string
  retry: string
  href: string
}) {
  return (
    <p className={styles.error}>
      {message}{' '}
      <a href={href}>{retry}</a>
    </p>
  )
}
