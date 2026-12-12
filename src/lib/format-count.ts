import { localeTags, type Locale } from '@/i18n/config'

type Unit = { size: number; suffix: string }

// English keeps K / M / B. Turkish spells thousands out ("bin") and uses Mn / Mr,
// because Intl's compact "B" means "bin" in Turkish and "billion" in English.
const UNITS: Record<Locale, Unit[]> = {
  en: [
    { size: 1e9, suffix: 'B' },
    { size: 1e6, suffix: 'M' },
    { size: 1e3, suffix: 'K' },
  ],
  tr: [
    { size: 1e9, suffix: ' Mr' },
    { size: 1e6, suffix: ' Mn' },
    { size: 1e3, suffix: ' bin' },
  ],
}

/** 944_512_345 -> "944.5M" (en) / "944,5 Mn" (tr). One decimal, locale decimal mark. */
export function formatCount(value: number, locale: Locale): string {
  const tag = localeTags[locale]
  const numberFormat = new Intl.NumberFormat(tag, { maximumFractionDigits: 1 })
  const units = UNITS[locale]

  for (let i = 0; i < units.length; i++) {
    const { size, suffix } = units[i]
    if (value < size) continue
    const rounded = Math.round((value / size) * 10) / 10
    // 999.96K rounds to 1000K: promote it to the next unit instead.
    if (rounded >= 1000 && i > 0) {
      const up = units[i - 1]
      return numberFormat.format(Math.round((value / up.size) * 10) / 10) + up.suffix
    }
    return numberFormat.format(rounded) + suffix
  }
  return new Intl.NumberFormat(tag).format(value)
}
