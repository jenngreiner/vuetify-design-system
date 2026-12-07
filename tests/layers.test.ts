/** The token layers and the tools that read them. */
import { describe, expect, test } from 'vitest'
import {
    flattenTokens,
    makeScale,
    primitiveTokens,
    referenceOf,
    resolveToken,
    SCALE_STEPS,
    semanticTokenFiles,
    statusTokens,
    themeTokens,
    traceThemeColor,
    type TokenTree,
} from '../theme'

describe('resolver', () => {
    const tokens = flattenTokens({
        color: {
            $type: 'color',
            raw: { $value: '#123456' },
            brand: { $value: '{color.raw}' },
            primary: { $value: '{color.brand}' },
            loopA: { $value: '{color.loopB}' },
            loopB: { $value: '{color.loopA}' },
            broken: { $value: '{color.missing}' },
        },
    })

    test('follows references to a literal and records the chain', () => {
        const { value, chain } = resolveToken(tokens, 'color.primary')
        expect(value).toBe('#123456')
        expect(chain.map(t => t.path)).toEqual(['color.primary', 'color.brand', 'color.raw'])
    })

    test('tokens inherit $type from their group', () => {
        expect(tokens.get('color.raw')?.type).toBe('color')
    })

    test('reports unknown and circular references', () => {
        expect(() => resolveToken(tokens, 'color.broken')).toThrow('color.broken refers to unknown token color.missing')
        expect(() => resolveToken(tokens, 'color.loopA')).toThrow('Circular reference')
    })
})

describe('color scales', () => {
    test('keep every anchor exactly, on 11 steps', () => {
        const anchors = ['#F8F5EE', '#F1E9D2', '#3C5243', '#2A3C32', '#1A2420', '#111F17']
        const scale = makeScale(anchors)
        expect(Object.keys(scale).map(Number)).toEqual([...SCALE_STEPS])
        const anchored = Object.values(scale).filter(c => c.anchor).map(c => c.hex)
        expect(anchored.sort()).toEqual([...anchors].sort())
    })

    test('put lighter anchors on lighter steps', () => {
        const scale = makeScale(['#111111', '#EEEEEE'])
        // #EEEEEE is 93% light, so step 100; #111111 is 7%, so step 950.
        expect(scale[100]).toEqual({ hex: '#EEEEEE', anchor: true })
        expect(scale[950]).toEqual({ hex: '#111111', anchor: true })
        expect(scale[50].anchor).toBe(false)
    })
})

describe('layering rules', () => {
    const semanticFiles = Object.entries(semanticTokenFiles).flatMap(([family, file]) =>
        (['light', 'dark'] as const).map(mode => [`${family} ${mode}`, (file as TokenTree)[mode] as TokenTree] as const),
    )

    test.each(semanticFiles)('%s: semantic colors only point at primitives', (_, tree) => {
        for (const token of flattenTokens(tree).values()) {
            const target = referenceOf(token.value)
            expect(target, `${token.path} should be a reference, not a raw value`).toBeDefined()
            expect(primitiveTokens.has(target!), `${token.path} → ${target} should be a primitive`).toBe(true)
        }
    })

    test('status colors only point at primitives', () => {
        for (const token of statusTokens.values()) {
            expect(primitiveTokens.has(referenceOf(token.value) ?? '')).toBe(true)
        }
    })

    test('every theme defines the same semantic colors', () => {
        const names = (family: keyof typeof semanticTokenFiles, mode: 'light' | 'dark') =>
            [...themeTokens(family, mode).keys()].filter(p => !primitiveTokens.has(p)).sort()
        const expected = names('base', 'light')
        for (const family of Object.keys(semanticTokenFiles) as (keyof typeof semanticTokenFiles)[]) {
            expect(names(family, 'light')).toEqual(expected)
            expect(names(family, 'dark')).toEqual(expected)
        }
    })
})

test('traceThemeColor shows the path from meaning to raw value', () => {
    expect(traceThemeColor('forestDawn', 'light', 'primary').map(t => t.path)).toEqual([
        'color.primary',
        'color.forestDawn.pine.700',
    ])
    expect(traceThemeColor('forestDawn', 'light', 'primary').at(-1)?.value).toBe('#3B7A57')
})
