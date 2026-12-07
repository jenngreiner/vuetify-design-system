import type { ThemeDefinition } from 'vuetify'
import { bestContrast, contrastRatio, mix } from './color'
import {
    statusColors,
    themeFamilies,
    type ThemeFamily,
    type ThemeFamilyName,
    type ThemeMode,
    type ThemePalette,
} from './tokens'

/** Light ink for text on dark colors; dark ink comes from each palette's `dark`. */
const WHITE = '#FFFFFF'
const BLACK = '#000000'

/** WCAG AA contrast for normal text. */
export const MIN_TEXT_CONTRAST = 4.5

/** Colors that get lighten/darken variations by default. */
export const DEFAULT_VARIATION_COLORS = ['primary', 'accent']

/**
 * A color calculated from other colors in the same theme: `from`, optionally
 * mixed `amount` (0–1) of the way toward `mixWith`. Names refer to the
 * theme's own colors, or "white"/"black".
 */
export interface ColorRule {
    from: string
    mixWith?: string
    amount?: number
    /** Plain-language summary, for docs and token tracing. */
    description: string
}

/**
 * Surface colors tinted to the palette, so cards, menus and fields belong to
 * the theme instead of Vuetify's neutral greys.
 */
export const surfaceRules: Record<ThemeMode, Record<string, ColorRule>> = {
    light: {
        surface: { from: 'background', mixWith: 'white', amount: 0.6, description: 'Cards, sheets and menus: the background, 60% of the way to white.' },
        'surface-light': { from: 'background', mixWith: 'dark', amount: 0.06, description: 'Filled fields and hover tints: the background, 6% of the way to the dark neutral.' },
        'surface-variant': { from: 'dark', description: 'Inverted, high-contrast surface (tooltips, snackbars): the dark neutral.' },
    },
    dark: {
        surface: { from: 'background', mixWith: 'white', amount: 0.06, description: 'Cards, sheets and menus: the background, 6% of the way to white.' },
        'surface-light': { from: 'background', mixWith: 'white', amount: 0.14, description: 'Filled fields and hover tints: the background, 14% of the way to white.' },
        'surface-variant': { from: 'primary', mixWith: 'white', amount: 0.6, description: 'Inverted, high-contrast surface (tooltips, snackbars): primary, 60% of the way to white.' },
    },
}

/** Lighter and darker versions, added as `<name>-<suffix>` for each color in `variations`. */
export const variationRules: Record<string, Omit<ColorRule, 'from'>> = {
    'lighten-1': { mixWith: 'white', amount: 0.25, description: '25% of the way to white.' },
    'lighten-2': { mixWith: 'white', amount: 0.5, description: '50% of the way to white.' },
    'darken-1': { mixWith: 'black', amount: 0.2, description: '20% of the way to black.' },
    'darken-2': { mixWith: 'black', amount: 0.4, description: '40% of the way to black.' },
}

/** How every `on-<name>` text color is chosen (see readableOn()). */
export const ON_COLOR_RULE =
    `The theme's dark neutral or white, whichever contrasts more; pure black or white if neither reaches ${MIN_TEXT_CONTRAST}:1.`

/** Calculates a rule's color from the theme's colors. */
export function applyColorRule(rule: Pick<ColorRule, 'from' | 'mixWith' | 'amount'>, colors: Record<string, string>): string {
    const pick = (name: string) => (name === 'white' ? WHITE : name === 'black' ? BLACK : colors[name])
    const from = pick(rule.from)
    if (!from) throw new Error(`Color rule refers to unknown color ${rule.from}`)
    if (!rule.mixWith) return from
    const other = pick(rule.mixWith)
    if (!other) throw new Error(`Color rule refers to unknown color ${rule.mixWith}`)
    return mix(from, other, rule.amount ?? 0)
}

/** The surface colors for a palette, from surfaceRules. */
export function deriveSurfaces(palette: ThemePalette, mode: ThemeMode): Record<string, string> {
    const colors = palette as unknown as Record<string, string>
    return Object.fromEntries(
        Object.entries(surfaceRules[mode]).map(([name, rule]) => [name, applyColorRule(rule, colors)]),
    )
}

/**
 * `<name>-lighten-1/2` and `<name>-darken-1/2` for each named color, from
 * variationRules. Generated here rather than with Vuetify's `variations`
 * option so they get readable on-* colors from deriveOnColors() like every
 * other color.
 */
export function deriveVariations(colors: Record<string, string>, names: string[]): Record<string, string> {
    const out: Record<string, string> = {}
    for (const name of names) {
        if (!colors[name]) continue
        for (const [suffix, rule] of Object.entries(variationRules)) {
            out[`${name}-${suffix}`] = applyColorRule({ ...rule, from: name }, colors)
        }
    }
    return out
}

/**
 * A text color for `background` that meets WCAG AA (4.5:1). Prefers the
 * palette's tinted dark ink or white; if neither is readable enough, falls
 * back to pure black or white, one of which always reaches at least 4.58:1.
 */
export function readableOn(background: string, darkInk: string): string {
    const preferred = bestContrast(background, [WHITE, darkInk])
    if (contrastRatio(background, preferred) >= MIN_TEXT_CONTRAST) return preferred
    return bestContrast(background, [WHITE, BLACK])
}

/** Adds a readable `on-<name>` text color for every color that doesn't have one. */
export function deriveOnColors(colors: Record<string, string>, darkInk: string): Record<string, string> {
    const on: Record<string, string> = {}
    for (const [name, value] of Object.entries(colors)) {
        if (name.startsWith('on-') || colors[`on-${name}`]) continue
        try {
            on[`on-${name}`] = readableOn(value, darkInk)
        } catch {
            // Not a hex color (e.g. a CSS keyword); leave it to Vuetify.
        }
    }
    return on
}

export interface MakeThemeOptions {
    /** Colors to generate lighten/darken variations for (default: primary, accent). */
    variations?: string[]
}

/**
 * Builds a Vuetify theme from a palette: the palette colors, the shared
 * status colors, surfaces tinted to the palette, lighten/darken variations,
 * and a text color for each that meets WCAG AA. `colors` adds or overrides
 * any color for this theme only, including surfaces and on-* colors.
 *
 *   makeTheme(themeFamilies.coastalMist.dark, 'dark')
 */
export function makeTheme(
    palette: ThemePalette,
    mode: ThemeMode,
    colors: Record<string, string> = {},
    { variations = DEFAULT_VARIATION_COLORS }: MakeThemeOptions = {},
): ThemeDefinition {
    const base = {
        ...palette,
        ...statusColors,
        ...deriveSurfaces(palette, mode),
        ...colors,
    }
    const withVariations = { ...base, ...deriveVariations(base, variations), ...colors }
    return {
        dark: mode === 'dark',
        colors: {
            ...withVariations,
            ...deriveOnColors(withVariations, palette.dark),
        },
    }
}

/**
 * The Vuetify theme name for a family and mode: "forestDawnDark", or plain
 * "light"/"dark" for the base family.
 */
export function themeName(family: ThemeFamilyName | (string & {}), mode: ThemeMode): string {
    if (family === 'base') return mode
    return family + mode.charAt(0).toUpperCase() + mode.slice(1)
}

/** Builds the light and dark theme for every family, keyed by themeName(). */
export function makeThemes(
    families: Record<string, ThemeFamily> = themeFamilies,
): Record<string, ThemeDefinition> {
    const themes: Record<string, ThemeDefinition> = {}
    for (const [family, { light, dark }] of Object.entries(families)) {
        themes[themeName(family, 'light')] = makeTheme(light, 'light')
        themes[themeName(family, 'dark')] = makeTheme(dark, 'dark')
    }
    return themes
}

/** Families as { value, title } items, ready for a v-select. */
export const themeFamilyOptions = Object.entries(themeFamilies).map(([value, family]) => ({
    value: value as ThemeFamilyName,
    title: family.label,
}))
