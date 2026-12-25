/**
 * Advance widths from a TrueType font, read straight from its `hmtx` table. Satori lays text out at
 * render time and gives no width back, so the card code needs these numbers to size a headline.
 * Kerning is not applied, which only makes the estimate a little wider than the render.
 */
export type TextMeasurer = {
  /** Width of `text` in em (1 em = font size). */
  emWidth(text: string): number
}

export function createTextMeasurer(font: ArrayBuffer): TextMeasurer {
  const view = new DataView(font)
  const tables = new Map<string, number>()
  const tableCount = view.getUint16(4)
  for (let i = 0; i < tableCount; i++) {
    const record = 12 + i * 16
    const tag = String.fromCharCode(
      view.getUint8(record),
      view.getUint8(record + 1),
      view.getUint8(record + 2),
      view.getUint8(record + 3),
    )
    tables.set(tag, view.getUint32(record + 8))
  }
  const need = (tag: string) => {
    const offset = tables.get(tag)
    if (offset === undefined) throw new Error(`font table ${tag} missing`)
    return offset
  }

  const unitsPerEm = view.getUint16(need('head') + 18)
  const hmtx = need('hmtx')
  const metricCount = view.getUint16(need('hhea') + 34)

  // cmap format 4 (BMP): prefer the Unicode subtables.
  const cmap = need('cmap')
  let subtable = -1
  for (let i = 0; i < view.getUint16(cmap + 2); i++) {
    const record = cmap + 4 + i * 8
    const platform = view.getUint16(record)
    const candidate = cmap + view.getUint32(record + 4)
    if ((platform === 0 || platform === 3) && view.getUint16(candidate) === 4) {
      subtable = candidate
      break
    }
  }
  if (subtable < 0) throw new Error('font has no format 4 cmap')

  const segX2 = view.getUint16(subtable + 6)
  const endCodes = subtable + 14
  const startCodes = subtable + 16 + segX2
  const idDeltas = startCodes + segX2
  const idRangeOffsets = idDeltas + segX2

  function glyphIndex(code: number): number {
    for (let seg = 0; seg < segX2 / 2; seg++) {
      if (view.getUint16(endCodes + seg * 2) < code) continue
      const start = view.getUint16(startCodes + seg * 2)
      if (start > code) return 0
      const delta = view.getUint16(idDeltas + seg * 2)
      const rangeOffset = view.getUint16(idRangeOffsets + seg * 2)
      if (rangeOffset === 0) return (code + delta) & 0xffff
      const address = idRangeOffsets + seg * 2 + rangeOffset + (code - start) * 2
      const glyph = view.getUint16(address)
      return glyph === 0 ? 0 : (glyph + delta) & 0xffff
    }
    return 0
  }

  function advance(glyph: number): number {
    const index = Math.min(glyph, metricCount - 1)
    return view.getUint16(hmtx + index * 4)
  }

  return {
    emWidth(text) {
      let units = 0
      for (const char of text) units += advance(glyphIndex(char.codePointAt(0) ?? 0))
      return units / unitsPerEm
    },
  }
}
