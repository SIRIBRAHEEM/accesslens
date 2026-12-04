// WCAG contrast math, plain functions, no dependencies.

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const m = hex.trim().replace(/^#/, '')
  if (!/^[0-9a-fA-F]{6}$/.test(m) && !/^[0-9a-fA-F]{3}$/.test(m)) return null
  const full = m.length === 3 ? m.split('').map((c) => c + c).join('') : m
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  }
}

function channelLuminance(c: number): number {
  const s = c / 255
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
}

export function relativeLuminance(hex: string): number | null {
  const rgb = hexToRgb(hex)
  if (!rgb) return null
  return 0.2126 * channelLuminance(rgb.r) + 0.7152 * channelLuminance(rgb.g) + 0.0722 * channelLuminance(rgb.b)
}

export function contrastRatio(fg: string, bg: string): number | null {
  const l1 = relativeLuminance(fg)
  const l2 = relativeLuminance(bg)
  if (l1 === null || l2 === null) return null
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return (lighter + 0.05) / (darker + 0.05)
}

export type Grade = { label: string; pass: boolean; needed: number }

export function grades(ratio: number): Grade[] {
  return [
    { label: 'AA normal text', needed: 4.5, pass: ratio >= 4.5 },
    { label: 'AA large text', needed: 3, pass: ratio >= 3 },
    { label: 'AAA normal text', needed: 7, pass: ratio >= 7 },
    { label: 'AAA large text', needed: 4.5, pass: ratio >= 4.5 },
  ]
}

export function suggestFix(fg: string, bg: string, target = 4.5): string | null {
  // Darken or lighten the foreground in small steps until it passes.
  const rgb = hexToRgb(fg)
  if (!rgb) return null
  const bgLum = relativeLuminance(bg)
  if (bgLum === null) return null
  const goDarker = bgLum > 0.18
  for (let step = 1; step <= 40; step++) {
    const f = goDarker ? 1 - step * 0.025 : 1 + step * 0.04
    const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v * f)))
    const cand = '#' + [clamp(rgb.r), clamp(rgb.g), clamp(rgb.b)].map((v) => v.toString(16).padStart(2, '0')).join('')
    const r = contrastRatio(cand, bg)
    if (r !== null && r >= target) return cand
  }
  return null
}
