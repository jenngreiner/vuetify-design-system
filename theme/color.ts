/** Small color helpers for deriving theme colors from tokens. Hex in, hex out. */

type RGB = [number, number, number]

export function hexToRgb(hex: string): RGB {
    let h = hex.replace('#', '')
    if (h.length === 3) h = [...h].map(c => c + c).join('')
    if (!/^[0-9a-f]{6}$/i.test(h)) throw new Error(`Not a hex color: ${hex}`)
    const n = parseInt(h, 16)
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

export function rgbToHex([r, g, b]: RGB): string {
    return '#' + [r, g, b]
        .map(v => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase()
}

/** Blend `a` toward `b`. amount 0 = a, 1 = b. */
export function mix(a: string, b: string, amount: number): string {
    const [r1, g1, b1] = hexToRgb(a)
    const [r2, g2, b2] = hexToRgb(b)
    return rgbToHex([
        r1 + (r2 - r1) * amount,
        g1 + (g2 - g1) * amount,
        b1 + (b2 - b1) * amount,
    ])
}

/** WCAG 2 relative luminance, 0 (black) to 1 (white). */
export function luminance(hex: string): number {
    const channel = (v: number) => {
        const s = v / 255
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
    }
    const [r, g, b] = hexToRgb(hex)
    return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

/** WCAG 2 contrast ratio between two colors, 1 to 21. */
export function contrastRatio(a: string, b: string): number {
    const la = luminance(a)
    const lb = luminance(b)
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

/** Whichever candidate has the highest contrast against `background`. */
export function bestContrast(background: string, candidates: string[]): string {
    return candidates.reduce((best, c) =>
        contrastRatio(background, c) > contrastRatio(background, best) ? c : best)
}

/**
 * WCAG 2 rating of a contrast ratio for text:
 *   AAA      >= 7    normal text, enhanced
 *   AA       >= 4.5  normal text
 *   AA Large >= 3    large text only (18pt+, or 14pt+ bold)
 *   Fail     below 3
 */
export type ContrastLevel = 'AAA' | 'AA' | 'AA Large' | 'Fail'

export function contrastLevel(ratio: number): ContrastLevel {
    if (ratio >= 7) return 'AAA'
    if (ratio >= 4.5) return 'AA'
    if (ratio >= 3) return 'AA Large'
    return 'Fail'
}

/** Hue 0–360, saturation and lightness 0–100. */
export type HSL = [number, number, number]

export function hexToHsl(hex: string): HSL {
    const [r, g, b] = hexToRgb(hex).map(v => v / 255) as RGB
    const max = Math.max(r, g, b)
    const min = Math.min(r, g, b)
    const l = (max + min) / 2
    if (max === min) return [0, 0, l * 100]
    const d = max - min
    const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    let h: number
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0)
    else if (max === g) h = (b - r) / d + 2
    else h = (r - g) / d + 4
    return [h * 60, s * 100, l * 100]
}

export function hslToHex([h, s, l]: HSL): string {
    const hue = ((h % 360) + 360) % 360
    const sat = Math.min(100, Math.max(0, s)) / 100
    const lig = Math.min(100, Math.max(0, l)) / 100
    const a = sat * Math.min(lig, 1 - lig)
    const f = (n: number) => {
        const k = (n + hue / 30) % 12
        return 255 * (lig - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))
    }
    return rgbToHex([f(0), f(8), f(4)])
}
