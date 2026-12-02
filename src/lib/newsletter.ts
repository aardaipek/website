import type { Locale } from '@/i18n/config'

const subscriptions: { tr: string; en?: string } = {
  tr: 'https://bultenvedefter.substack.com/subscribe',
}

export function getNewsletterSubscription(locale: Locale) {
  const url = subscriptions[locale]
  return url ? { url, language: locale } : { url: subscriptions.tr, language: 'tr' as const }
}
