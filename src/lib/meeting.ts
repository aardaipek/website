/** Accept only public Google appointment pages, never calendar sharing or sign-in URLs. */
export function appointmentUrl(value: string | undefined): string | null {
  const url = value?.trim()
  if (!url) return null
  const short = /^https:\/\/calendar\.app\.google\/[A-Za-z0-9_-]+\/?$/
  const full = /^https:\/\/calendar\.google\.com\/calendar\/(?:u\/\d+\/)?appointments\/schedules\/[A-Za-z0-9_-]+\/?(?:\?[^\s#]*)?$/
  return short.test(url) || full.test(url) ? url : null
}
