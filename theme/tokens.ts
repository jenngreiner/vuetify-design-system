/**
 * Color tokens, read from the W3C Design Tokens files in tokens/:
 *
 *   tokens/primitives/color.tokens.json   raw colors, named by what they are
 *                                          (color.forestDawn.pine.700)
 *   tokens/semantic/<family>.tokens.json   what each color means in each mode
 *                                          (light.color.primary → {color.forestDawn.pine.700})
 *   tokens/semantic/status.tokens.json     error/info/warning/success, shared
 *
 * Shape, space, type, elevation and motion follow the same layers:
 * primitives (radius.lg), semantic tokens in tokens/semantic/foundation
 * (radius.container → {radius.lg}), and component tokens in
 * tokens/components (card.radius → {radius.container}). `npm run tokens`
 * turns them into styles/settings.scss, plugins/defaults.ts and
 * styles/tokens.css.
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
import elevationFile from '../tokens/primitives/elevation.tokens.json'
import fontFile from '../tokens/primitives/font.tokens.json'
import motionFile from '../tokens/primitives/motion.tokens.json'
import radiusFile from '../tokens/primitives/radius.tokens.json'
import spaceFile from '../tokens/primitives/space.tokens.json'
import foundationFile from '../tokens/semantic/foundation.tokens.json'
import alertFile from '../tokens/components/alert.tokens.json'
import appBarFile from '../tokens/components/app-bar.tokens.json'
import buttonFile from '../tokens/components/button.tokens.json'
import cardFile from '../tokens/components/card.tokens.json'
import chipFile from '../tokens/components/chip.tokens.json'
import fieldFile from '../tokens/components/field.tokens.json'
import gameMenuFile from '../tokens/components/game-menu.tokens.json'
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

/** Primitive shape, space, type, elevation and motion tokens (radius.lg, space.4, …). */
export const foundationPrimitiveTokens: TokenMap = mergeTokens(
    ...[radiusFile, spaceFile, fontFile, elevationFile, motionFile].map(f => flattenTokens(f as TokenTree)),
)

/** Semantic shape, space, type, elevation and motion tokens (radius.container, …). Shared by every theme. */
export const foundationTokens: TokenMap = flattenTokens(foundationFile as TokenTree)

/** Component tokens (card.radius, button.shape, appBar.background, …). */
export const componentTokens: TokenMap = mergeTokens(
    ...[alertFile, appBarFile, buttonFile, cardFile, chipFile, fieldFile, gameMenuFile].map(f => flattenTokens(f as TokenTree)),
)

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

export type TokenLayer = 'primitive' | 'semantic' | 'component'

/** Every token in one theme, all three layers. */
export function designTokens(family: keyof typeof semanticTokenFiles, mode: ThemeMode): TokenMap {
    return mergeTokens(themeTokens(family, mode), foundationPrimitiveTokens, foundationTokens, componentTokens)
}

/** Which layer a token path belongs to. */
export function tokenLayer(path: string): TokenLayer {
    if (componentTokens.has(path)) return 'component'
    if (primitiveTokens.has(path) || foundationPrimitiveTokens.has(path)) return 'primitive'
    return 'semantic'
}

/**
 * The chain from any token down to its raw value, in one theme:
 * traceToken('card.radius') → card.radius → radius.container → radius.lg (16px).
 */
export function traceToken(
    path: string,
    family: keyof typeof semanticTokenFiles = 'base',
    mode: ThemeMode = 'light',
): (Token & { layer: TokenLayer })[] {
    return resolveToken(designTokens(family, mode), path).chain.map(t => ({ ...t, layer: tokenLayer(t.path) }))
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
