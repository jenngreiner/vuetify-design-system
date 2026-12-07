/**
 * Snapshot of everything the design system produces today, so refactors
 * (like moving to layered tokens) can prove they change nothing visible.
 * If a snapshot fails, the output changed: check the diff, and only run
 * `npm test -- -u` when the change is intended.
 */
import { fileURLToPath } from 'node:url'
import { compile } from 'sass'
import { describe, expect, test } from 'vitest'
import { designSystemOptions } from '../plugins/options'
import { accentStrategies, deriveThemeFamily, makeThemes } from '../theme'

describe('themes', () => {
    test('every theme family, light and dark', () => {
        expect(makeThemes()).toMatchSnapshot()
    })

    test('theme builder output for sample seeds', () => {
        const families = Object.fromEntries(
            ['#3B7A57', '#C27A48', '#7E57C2', '#FFD600'].flatMap(primary =>
                accentStrategies.map(({ value }) => [
                    `${primary} ${value}`,
                    deriveThemeFamily('Sample', { primary, accentStrategy: value }),
                ]),
            ),
        )
        expect(families).toMatchSnapshot()
    })
})

describe('component defaults', () => {
    test('designSystemOptions.defaults', () => {
        expect(designSystemOptions.defaults).toMatchSnapshot()
    })
})

describe('SASS settings', () => {
    test('every Vuetify setting as resolved with ours', async () => {
        const lines: string[] = []
        compile(fileURLToPath(new URL('./sass-settings.scss', import.meta.url)), {
            loadPaths: [fileURLToPath(new URL('../node_modules', import.meta.url))],
            logger: { debug: message => lines.push(message), warn: () => {} },
            silenceDeprecations: ['import'],
        })
        expect(lines.length).toBeGreaterThan(100)
        // A readable text file, one setting per line, so diffs are easy to review.
        await expect(lines.join('\n') + '\n').toMatchFileSnapshot('./__snapshots__/sass-settings.txt')
    })
})
