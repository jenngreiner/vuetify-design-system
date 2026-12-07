/**
 * Color tokens, read from the W3C Design Tokens files in tokens/:
 *
 *   tokens/primitives/color.tokens.json   raw colors, named by what they are
 *                                          (color.forestDawn.pine.700)
 *   tokens/semantic/<family>.tokens.json   what each color means in each mode
 *                                          (light.color.primary → {color.forestDawn.pine.700})
 *   tokens/semantic/status.tokens.json     error/info/warning/success, shared
 *
 * A theme only changes the semantic layer. Themes are built from the resolved
 * semantic colors by makeTheme(); nothing else in the library should contain
 * a hex value.
 */
import primitiveFile from '../tokens/primitives/color.tokens.json'
import base from '../tokens/semantic/base.tokens.json'
import coastalMist from '../tokens/semantic/coastalMist.tokens.json'
import desertBloom from '../tokens/semantic/desertBloom.tokens.json'
import forestDawn from '../tokens/semantic/forestDawn.tokens.json'
import harvestGold from '../tokens/semantic/harvestGold.tokens.json'
import lavenderFields from '../tokens/semantic/lavenderFields.tokens.json'
import statusFile from '../tokens/semantic/status.tokens.json'
import { flattenTokens, mergeTokens, resolveToken, type Token, type TokenMap, type TokenTree } from './resolve'

export type ThemeMode = 'light' | 'dark'

/** The colors that make one theme (one family in one mode) distinct. */
export interface ThemePalette {
    primary: string
    accent: string
    /** A light neutral for the theme (tinted panels, chips). */
    light: string
    /** A dark neutral for the theme. */
    dark: string
    background: string
}

/** A named look with a light and a dark palette. */
export interface ThemeFamily {
    label: string
    light: ThemePalette
    dark: ThemePalette
}

/** Every primitive color token, flattened (e.g. "color.forestDawn.pine.700"). */
export const primitiveTokens: TokenMap = flattenTokens(primitiveFile as TokenTree)

/** The shared status tokens (color.error, color.info, …). */
export const statusTokens: TokenMap = flattenTokens(statusFile as TokenTree)

const sharedTokens = mergeTokens(primitiveTokens, statusTokens)

/** Each theme family's semantic token file, by family name. */
export const semanticTokenFiles = {
    // The design system's own look. Its themes are named plain
    // "light" and "dark" (see themeName()).
    base,
    forestDawn,
    desertBloom,
    coastalMist,
    lavenderFields,
    harvestGold,
} satisfies Record<string, TokenTree>

/**
 * All tokens one theme can see: the primitives, the shared status colors and
 * that family's semantic colors for the mode, as "color.primary" etc.
 */
export function themeTokens(family: keyof typeof semanticTokenFiles, mode: ThemeMode): TokenMap {
    const file = semanticTokenFiles[family] as TokenTree
    return mergeTokens(sharedTokens, flattenTokens(file[mode] as TokenTree))
}

/**
 * How a theme color is reached, from meaning to raw value:
 * traceThemeColor('forestDawn', 'light', 'primary') →
 * color.primary → color.forestDawn.pine.700 (#3B7A57).
 */
export function traceThemeColor(family: keyof typeof semanticTokenFiles, mode: ThemeMode, name: string): Token[] {
    return resolveToken(themeTokens(family, mode), `color.${name}`).chain
}

const resolveColor = (tokens: TokenMap, name: string) => resolveToken(tokens, `color.${name}`).value as string

const paletteRoles = ['primary', 'accent', 'light', 'dark', 'background'] as const satisfies (keyof ThemePalette)[]

function resolvePalette(family: keyof typeof semanticTokenFiles, mode: ThemeMode): ThemePalette {
    const tokens = themeTokens(family, mode)
    return Object.fromEntries(paletteRoles.map(role => [role, resolveColor(tokens, role)])) as unknown as ThemePalette
}

/** Status colors, shared by every theme so meaning stays consistent. */
export const statusColors = {
    error: resolveColor(sharedTokens, 'error'),
    info: resolveColor(sharedTokens, 'info'),
    warning: resolveColor(sharedTokens, 'warning'),
    success: resolveColor(sharedTokens, 'success'),
} as const

/** Every theme family with its light and dark palette, resolved from the token files. */
export const themeFamilies = Object.fromEntries(
    (Object.keys(semanticTokenFiles) as (keyof typeof semanticTokenFiles)[]).map(family => [
        family,
        {
            label: semanticTokenFiles[family].$extensions['ds.label'],
            light: resolvePalette(family, 'light'),
            dark: resolvePalette(family, 'dark'),
        },
    ]),
) as Record<keyof typeof semanticTokenFiles, ThemeFamily>

export type ThemeFamilyName = keyof typeof themeFamilies
