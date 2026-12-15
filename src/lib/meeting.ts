import { person } from './career'

const mailto = `mailto:${person.email}`

/**
 * Optional appointment link. Set MEETING_URL to an https URL when one exists.
 * Anything else stays an email link so the control is not a dead button.
 */
export function meetingHref(env: NodeJS.ProcessEnv = process.env): { href: string; external: boolean } {
  const url = env.MEETING_URL?.trim()
  if (url && /^https:\/\/[^\s]+$/.test(url)) return { href: url, external: true }
  return { href: mailto, external: false }
}
