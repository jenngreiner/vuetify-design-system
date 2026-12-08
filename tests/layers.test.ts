/** The token layers and the tools that read them. */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, test } from 'vitest'
import { buildTokenOutputs } from '../scripts/outputs'
import {
    componentTokens,
    foundationPrimitiveTokens,
    foundationTokens,
    traceToken,
    semanticChanges,
    tokenCatalog,
    tokenCssVar,
    tokenLayerCounts,
    tokenOutput,
    tokenUsage,
    componentTokens,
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

describe('foundation and component layers', () => {
    const themeColorPaths = new Set([...themeTokens('base', 'light').keys()].filter(p => !primitiveTokens.has(p)))

    test('semantic shape, space, type, elevation and motion tokens only point at primitives', () => {
        for (const token of foundationTokens.values()) {
            const target = referenceOf(token.value)
            expect(target, `${token.path} should be a reference`).toBeDefined()
            expect(foundationPrimitiveTokens.has(target!), `${token.path} → ${target} should be a primitive`).toBe(true)
        }
    })

    test('component tokens only point at semantic tokens', () => {
        for (const token of componentTokens.values()) {
            const target = referenceOf(token.value)
            expect(target, `${token.path} should be a reference`).toBeDefined()
            expect(
                foundationTokens.has(target!) || themeColorPaths.has(target!),
                `${token.path} → ${target} should be a semantic token, not a primitive`,
            ).toBe(true)
        }
    })

    test('spacing is one 4px step times the token number', () => {
        for (const [path, token] of foundationPrimitiveTokens) {
            const step = path.match(/^space\.(\d+)$/)?.[1]
            if (step) expect(token.value).toBe(`${Number(step) * 4}px`)
        }
    })

    test('traceToken goes component → semantic → primitive', () => {
        const chain = traceToken('card.radius')
        expect(chain.map(t => [t.path, t.layer])).toEqual([
            ['card.radius', 'component'],
            ['radius.container', 'semantic'],
            ['radius.lg', 'primitive'],
        ])
        expect(chain[chain.length - 1]!.value).toBe('16px')
        // Theme colors: only the semantic → primitive link changes between themes.
        expect(traceToken('appBar.background', 'coastalMist', 'dark').map(t => t.path)).toEqual([
            'appBar.background',
            'color.background',
            'color.coastalMist.mist.900',
        ])
    })
})

describe('token graph', () => {
    test('tokenUsage finds direct users and every component token downstream', () => {
        const usage = tokenUsage('radius.lg')
        expect(usage.direct).toEqual(['radius.container'])
        expect(usage.components).toContain('card.radius')
        expect(usage.components).not.toContain('button.shape')
        expect(tokenUsage('color.primary').components).toContain('gameMenu.item.selectedBackground')
    })

    test('a theme switch only changes semantic tokens', () => {
        const changes = semanticChanges(['base', 'light'], ['forestDawn', 'dark'])
        expect(changes.length).toBeGreaterThan(0)
        for (const c of changes) {
            expect(componentTokens.has(c.path)).toBe(false)
            expect(tokenCatalog('base', 'light').find(t => t.path === c.path)?.layer).toBe('semantic')
        }
        expect(changes.find(c => c.path === 'color.primary')).toEqual({
            path: 'color.primary',
            from: 'color.base.green.800',
            to: expect.stringMatching(/^color\.forestDawn\./),
        })
        expect(semanticChanges(['base', 'light'], ['base', 'light'])).toEqual([])
    })

    test('catalog, layer counts and outputs agree with the generated files', () => {
        const counts = tokenLayerCounts()
        expect(counts.primitive + counts.semantic + counts.component).toBe(tokenCatalog().length)
        expect(counts.component).toBe(componentTokens.size)
        const card = componentTokens.get('card.radius')!
        expect(tokenOutput(card)).toEqual({ sass: 'card-border-radius', cssVar: '--ds-card-radius' })
        expect(tokenOutput(componentTokens.get('button.shape')!).default).toEqual({ component: 'VBtn', prop: 'rounded' })
        expect(tokenCssVar('color.forestDawn.pine.700')).toBe('--ds-color-forest-dawn-pine-700')
        expect(buildTokenOutputs()['styles/tokens.css']).toContain('--ds-card-radius: var(--ds-radius-container);')
    })
})

test('generated files are up to date (run `npm run tokens`)', () => {
    for (const [path, content] of Object.entries(buildTokenOutputs())) {
        const onDisk = readFileSync(fileURLToPath(new URL(`../${path}`, import.meta.url)), 'utf8')
        expect(onDisk, `${path} is out of date: run npm run tokens`).toBe(content)
    }
})
