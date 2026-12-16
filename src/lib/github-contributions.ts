const githubAccount = 'aardaipek'
export const githubProfile = `https://github.com/${githubAccount}`

export type Contribution = {
  date: string
  count: number
  level: number
}

export async function getGitHubContributions(): Promise<Contribution[]> {
  try {
    const response = await fetch(`https://github.com/users/${githubAccount}/contributions`, {
      headers: { 'Accept-Language': 'en' },
      next: { revalidate: 21_600 },
      signal: AbortSignal.timeout(5_000),
    })
    if (!response.ok) return []

    const html = await response.text()
    const counts = new Map<string, number>()
    for (const [, tag, rawCount] of html.matchAll(/(<tool-tip\b[^>]*>)\s*(No|[\d,]+) contributions? on /g)) {
      const id = tag.match(/\bfor="([^"]+)"/)?.[1]
      if (id) counts.set(id, rawCount === 'No' ? 0 : Number(rawCount.replaceAll(',', '')))
    }

    const days: Contribution[] = []
    for (const [tag] of html.matchAll(/<td\b[^>]*\bdata-date="[^"]+"[^>]*>/g)) {
      const date = tag.match(/\bdata-date="(\d{4}-\d{2}-\d{2})"/)?.[1]
      const level = tag.match(/\bdata-level="([0-4])"/)?.[1]
      const id = tag.match(/\bid="([^"]+)"/)?.[1]
      const count = id ? counts.get(id) : undefined
      if (date && level && count !== undefined && Number.isSafeInteger(count)) {
        days.push({ date, count, level: Number(level) })
      }
    }

    days.sort((a, b) => a.date.localeCompare(b.date))
    // Avoid presenting an incomplete parse as a full calendar.
    if (days.length < 364 || days.some((day, index) =>
      index > 0 && Date.parse(day.date) - Date.parse(days[index - 1].date) !== 86_400_000,
    )) return []

    return days.slice(-364)
  } catch {
    return []
  }
}
