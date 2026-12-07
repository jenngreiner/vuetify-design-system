import type { ThemeDefinition } from 'vuetify'
import {
    statusColors,
    themeFamilies,
    type ThemeFamily,
    type ThemeFamilyName,
    type ThemeMode,
    type ThemePalette,
} from './tokens'

/**
 * Builds a Vuetify theme from a palette. Every theme gets the shared status
 * colors; `colors` can add or override any Vuetify color for this theme only.
 *
 *   makeTheme(themeFamilies.coastalMist.dark, 'dark')
 */
export function makeTheme(
    palette: ThemePalette,
    mode: ThemeMode,
    colors: Record<string, string> = {},
): ThemeDefinition {
    return {
        dark: mode === 'dark',
        colors: {
            ...palette,
            ...statusColors,
            ...colors,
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
