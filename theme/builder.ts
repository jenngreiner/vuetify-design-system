/**
 * Theme builder: derives a whole theme family (light and dark palettes) from
 * one primary color, so a new look needs one decision instead of ten hex
 * values. Every theme made from the result still gets WCAG AA text colors
 * from makeTheme().
 */
import { contrastRatio, hexToHsl, hslToHex, type HSL } from './color'
import type { ThemeFamily, ThemePalette } from './tokens'

/** How to pick an accent from the primary's hue, on the color wheel. */
export type AccentStrategy = 'complementary' | 'analogous' | 'triadic' | 'split'

export const accentStrategies: { value: AccentStrategy; title: string; offset: number }[] = [
    { value: 'complementary', title: 'Complementary', offset: 180 },
    { value: 'split', title: 'Split', offset: 150 },
    { value: 'triadic', title: 'Triadic', offset: 120 },
    { value: 'analogous', title: 'Analogous', offset: 40 },
]

export interface ThemeSeed {
    /** The one required color. Used as-is for the light palette's primary. */
    primary: string
    /** An exact accent. When missing, one is picked with `accentStrategy`. */
    accent?: string
    /** Used when `accent` is missing (default: 'complementary'). */
    accentStrategy?: AccentStrategy
}

/**
 * WCAG 1.4.11: icons, borders and other non-text UI need 3:1 against what's
 * around them. Primary is used that way (outlined buttons, links, focus
 * rings), so it should reach this against the background.
 */
export const MIN_UI_CONTRAST = 3

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

/** The accent hue/saturation for a primary, before it's fitted to a mode. */
export function suggestAccent(primary: string, strategy: AccentStrategy = 'complementary'): string {
    const [h, s] = hexToHsl(primary)
    const offset = accentStrategies.find(a => a.value === strategy)?.offset ?? 180
    return hslToHex([h + offset, clamp(s, 45, 80), 62])
}

/** A brighter, softer version of a color that reads on a dark background. */
function forDark([h, s, l]: HSL): string {
    return hslToHex([h, Math.min(s, 75), clamp(l + 22, 62, 78)])
}

/** Neutrals tinted toward the primary's hue, like the hand-made families. */
function neutrals([h, s]: HSL) {
    const tint = Math.min(s, 45)
    return {
        light: {
            background: hslToHex([h, tint * 0.5, 97]),
            light: hslToHex([h, tint * 0.6, 91]),
            dark: hslToHex([h, tint * 0.5, 18]),
        },
        dark: {
            background: hslToHex([h, tint * 0.4, 11]),
            light: hslToHex([h, tint * 0.4, 26]),
            dark: hslToHex([h, tint * 0.45, 7]),
        },
    }
}

/**
 * A full theme family from one primary color. Pass the result to makeTheme()
 * for each mode, or add it to themeFamilies in tokens.ts.
 *
 *   deriveThemeFamily('Ocean', { primary: '#1F6F8B' })
 */
export function deriveThemeFamily(label: string, seed: ThemeSeed): ThemeFamily {
    const primaryHsl = hexToHsl(seed.primary)
    const accentLight = seed.accent ?? suggestAccent(seed.primary, seed.accentStrategy)
    const n = neutrals(primaryHsl)

    const light: ThemePalette = {
        primary: hslToHex(primaryHsl),
        accent: accentLight.toUpperCase(),
        ...n.light,
    }
    const dark: ThemePalette = {
        primary: forDark(primaryHsl),
        accent: forDark(hexToHsl(accentLight)),
        ...n.dark,
    }
    return { label, light, dark }
}

/**
 * The closest primary (same hue and saturation, darker or lighter) that
 * reaches MIN_UI_CONTRAST against the light background derived from it.
 * Returns the input unchanged when it already does.
 */
export function fitPrimaryContrast(primary: string): string {
    const [h, s, l] = hexToHsl(primary)
    // The background depends only on hue and saturation, so it stays put.
    const background = neutrals([h, s, l]).light.background
    for (let next = l; next >= 0; next -= 1) {
        const candidate = hslToHex([h, s, next])
        if (contrastRatio(candidate, background) >= MIN_UI_CONTRAST) return candidate
    }
    return primary
}

/** A camelCase key for themeFamilies from a label ("My Theme" → "myTheme"). */
export function themeKey(label: string): string {
    const words = label.trim().replace(/['’]/g, '').replace(/[^a-zA-Z0-9]+/g, ' ').trim().split(' ').filter(Boolean)
    if (!words.length) return 'customTheme'
    const key = words
        .map((w, i) => (i === 0 ? w.toLowerCase() : w[0]!.toUpperCase() + w.slice(1).toLowerCase()))
        .join('')
    return /^[0-9]/.test(key) ? `theme${key}` : key
}

/** The family as source code, ready to paste into themeFamilies in tokens.ts. */
export function themeFamilyCode(family: ThemeFamily): string {
    const palette = (p: ThemePalette) => [
        `            primary: '${p.primary}',`,
        `            accent: '${p.accent}',`,
        `            light: '${p.light}',`,
        `            dark: '${p.dark}',`,
        `            background: '${p.background}',`,
    ].join('\n')
    return [
        `    ${themeKey(family.label)}: {`,
        `        label: '${family.label.replace(/'/g, "\\'")}',`,
        `        light: {`,
        palette(family.light),
        `        },`,
        `        dark: {`,
        palette(family.dark),
        `        },`,
        `    },`,
    ].join('\n')
}
