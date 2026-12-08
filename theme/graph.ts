/**
 * Questions about how tokens connect, for documentation and tools:
 * who uses a token, where it ends up in Vuetify, and what a theme switch
 * actually changes.
 */
import { referenceOf, resolveToken, type Token, type TokenMap } from './resolve'
import {
    componentTokens,
    designTokens,
    primitiveTokens,
    semanticTokenFiles,
    themeTokens,
    tokenLayer,
    type ThemeMode,
    type TokenLayer,
} from './tokens'

type Family = keyof typeof semanticTokenFiles

/** The CSS custom property a token is emitted as in styles/tokens.css: forestDawn.pine.700 → --ds-forest-dawn-pine-700. */
export function tokenCssVar(path: string): string {
    return '--ds-' + path.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase().replace(/\./g, '-')
}

/** Where a token lands in Vuetify, read from its `ds.vuetify` extension. */
export interface TokenOutput {
    /** A Vuetify SASS setting, e.g. "card-border-radius". */
    sass?: string
    /** A step of Vuetify's rounded scale, e.g. "lg". */
    rounded?: string
    /** A Vuetify component default, e.g. { component: 'VBtn', prop: 'rounded' }. */
    default?: { component: string; prop: string }
    /** The CSS custom property in styles/tokens.css. */
    cssVar: string
}

export function tokenOutput(token: Token): TokenOutput {
    const ext = token.extensions?.['ds.vuetify'] as Omit<TokenOutput, 'cssVar'> | undefined
    return {
        ...(ext?.sass ? { sass: ext.sass } : {}),
        ...(ext?.rounded ? { rounded: ext.rounded } : {}),
        ...(ext?.default ? { default: { component: ext.default.component, prop: ext.default.prop } } : {}),
        cssVar: tokenCssVar(token.path),
    }
}

/** A token with its layer and resolved value in one theme. */
export interface TokenEntry extends Token {
    layer: TokenLayer
    resolved: unknown
}

/**
 * Every token the design system defines, with its layer and resolved value in
 * one theme. Primitive colors are included; semantic colors are the family's
 * for that mode.
 */
export function tokenCatalog(family: Family = 'base', mode: ThemeMode = 'light'): TokenEntry[] {
    const tokens = designTokens(family, mode)
    return [...tokens.values()].map(t => ({
        ...t,
        layer: tokenLayer(t.path),
        resolved: resolveToken(tokens, t.path).value,
    }))
}

/** Counts of tokens in each layer. */
export function tokenLayerCounts(family: Family = 'base', mode: ThemeMode = 'light'): Record<TokenLayer, number> {
    const counts: Record<TokenLayer, number> = { primitive: 0, semantic: 0, component: 0 }
    for (const path of designTokens(family, mode).keys()) counts[tokenLayer(path)]++
    return counts
}

/**
 * Who uses a token in one theme. `direct` refers to it by name; `components`
 * are the component tokens whose chain passes through it, at any depth.
 * tokenUsage('radius.lg') → direct: [radius.container], components: [card.radius, …]
 */
export function tokenUsage(
    path: string,
    family: Family = 'base',
    mode: ThemeMode = 'light',
): { direct: string[]; components: string[] } {
    const tokens = designTokens(family, mode)
    if (!tokens.has(path)) throw new Error(`Unknown token ${path}`)
    const direct = [...tokens.values()].filter(t => referenceOf(t.value) === path).map(t => t.path)
    const components = [...componentTokens.keys()].filter(
        c => c !== path && resolveToken(tokens, c).chain.some(t => t.path === path),
    )
    return { direct, components }
}

/** A semantic token that points somewhere else after a theme switch. */
export interface SemanticChange {
    path: string
    from: string
    to: string
}

/**
 * What switching themes changes: the semantic tokens that point at a
 * different primitive. Component tokens and primitives never change; that's
 * the point of the layers.
 * semanticChanges(['base', 'light'], ['forestDawn', 'dark']) → [{ path: 'color.primary', from: …, to: … }, …]
 */
export function semanticChanges(
    [fromFamily, fromMode]: [Family, ThemeMode],
    [toFamily, toMode]: [Family, ThemeMode],
): SemanticChange[] {
    const before = themeTokens(fromFamily, fromMode)
    const after = themeTokens(toFamily, toMode)
    const semantic = (map: TokenMap) =>
        [...map.keys()].filter(p => !primitiveTokens.has(p))
    const paths = new Set([...semantic(before), ...semantic(after)])
    const changes: SemanticChange[] = []
    for (const path of paths) {
        const from = String(before.get(path)?.value ?? '')
        const to = String(after.get(path)?.value ?? '')
        if (from !== to) changes.push({ path, from: referenceOf(from) ?? from, to: referenceOf(to) ?? to })
    }
    return changes
}
