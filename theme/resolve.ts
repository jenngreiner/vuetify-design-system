/**
 * A small resolver for W3C Design Tokens (DTCG) files: tokens are objects with
 * a `$value`, groups are plain objects, `$type` is inherited from the nearest
 * group, and a value of "{path.to.token}" refers to another token.
 */

/** A token or group as written in a .tokens.json file. */
export interface TokenTree {
    $value?: unknown
    $type?: string
    $description?: string
    $extensions?: Record<string, unknown>
    [key: string]: unknown
}

export interface Token {
    /** Dot path, e.g. "color.forestDawn.pine.700". */
    path: string
    /** The value as written: a literal or a "{reference}". */
    value: unknown
    type?: string
    description?: string
    extensions?: Record<string, unknown>
}

export type TokenMap = Map<string, Token>

const REFERENCE = /^\{([^{}]+)\}$/

/** The path a value refers to, or undefined if it's a literal. */
export function referenceOf(value: unknown): string | undefined {
    return typeof value === 'string' ? value.match(REFERENCE)?.[1] : undefined
}

/** Flattens a token file into a map of dot paths to tokens. */
export function flattenTokens(tree: TokenTree, prefix = '', type?: string, into: TokenMap = new Map()): TokenMap {
    const groupType = tree.$type ?? type
    if ('$value' in tree) {
        into.set(prefix, {
            path: prefix,
            value: tree.$value,
            type: groupType,
            description: tree.$description,
            extensions: tree.$extensions,
        })
        return into
    }
    for (const [key, child] of Object.entries(tree)) {
        if (key.startsWith('$') || typeof child !== 'object' || child === null) continue
        flattenTokens(child as TokenTree, prefix ? `${prefix}.${key}` : key, groupType, into)
    }
    return into
}

/** Combines token maps; later maps win for the same path. */
export function mergeTokens(...maps: TokenMap[]): TokenMap {
    return new Map(maps.flatMap(m => [...m]))
}

/**
 * Follows references from `path` to a literal value. `chain` lists every
 * token passed through, starting with `path` itself, so tools can show how a
 * value was reached: color.primary → color.forestDawn.pine.700 → #3B7A57.
 */
export function resolveToken(tokens: TokenMap, path: string): { value: unknown; chain: Token[] } {
    const chain: Token[] = []
    let current = path
    for (;;) {
        const token = tokens.get(current)
        if (!token) {
            const from = chain[chain.length - 1]
            throw new Error(from ? `${from.path} refers to unknown token ${current}` : `Unknown token ${current}`)
        }
        if (chain.includes(token)) {
            throw new Error(`Circular reference: ${[...chain, token].map(t => t.path).join(' → ')}`)
        }
        chain.push(token)
        const next = referenceOf(token.value)
        if (!next) return { value: token.value, chain }
        current = next
    }
}

/** Resolves every token in `paths` (default: all) to its literal value. */
export function resolveAll(tokens: TokenMap, paths: Iterable<string> = tokens.keys()): Record<string, unknown> {
    const out: Record<string, unknown> = {}
    for (const path of paths) out[path] = resolveToken(tokens, path).value
    return out
}
