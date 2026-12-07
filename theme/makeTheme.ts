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
 * Surface colors tinted to the palette, so cards, menus and fields belong to
 * the theme instead of Vuetify's neutral greys.
 *   surface:         cards, sheets, menus (a step off the background)
 *   surface-light:   filled fields, hover tints
 *   surface-variant: inverted, high-contrast surface (tooltips, snackbars)
 */
export function deriveSurfaces(palette: ThemePalette, mode: ThemeMode): Record<string, string> {
    const { background, primary, dark } = palette
    return mode === 'light'
        ? {
            surface: mix(background, WHITE, 0.6),
            'surface-light': mix(background, dark, 0.06),
            'surface-variant': dark,
        }
        : {
            surface: mix(background, WHITE, 0.06),
            'surface-light': mix(background, WHITE, 0.14),
            'surface-variant': mix(primary, WHITE, 0.6),
        }
}

/**
 * `<name>-lighten-1/2` and `<name>-darken-1/2` for each named color.
 * Generated here rather than with Vuetify's `variations` option so they get
 * readable on-* colors from deriveOnColors() like every other color.
 */
export function deriveVariations(colors: Record<string, string>, names: string[]): Record<string, string> {
    const out: Record<string, string> = {}
    for (const name of names) {
        const c = colors[name]
        if (!c) continue
        out[`${name}-lighten-1`] = mix(c, WHITE, 0.25)
        out[`${name}-lighten-2`] = mix(c, WHITE, 0.5)
        out[`${name}-darken-1`] = mix(c, BLACK, 0.2)
        out[`${name}-darken-2`] = mix(c, BLACK, 0.4)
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
