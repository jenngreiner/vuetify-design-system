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
