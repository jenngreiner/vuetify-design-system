/**
 * Color scales: eleven steps from 50 (lightest) to 950 (darkest), built
 * around hand-picked "anchor" colors that are kept exactly. Anchors go to
 * the step closest to their lightness; the steps between them are mixed from
 * the anchors on either side (in RGB, so neutrals stay muted instead of
 * sweeping through bright hues), and the steps beyond them keep the nearest
 * anchor's hue and saturation.
 */
import { hexToHsl, hslToHex, mix } from './color'

export const SCALE_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const
export type ScaleStep = (typeof SCALE_STEPS)[number]

/** The lightness (0–100) each step aims for when it isn't an anchor. */
export const SCALE_LIGHTNESS: Record<ScaleStep, number> = {
    50: 97, 100: 93, 200: 85, 300: 75, 400: 65, 500: 55,
    600: 45, 700: 35, 800: 25, 900: 15, 950: 8,
}

export interface ScaleColor {
    hex: string
    /** True when this step is one of the hand-picked colors, unchanged. */
    anchor: boolean
}

export type ColorScale = Record<ScaleStep, ScaleColor>

/**
 * Picks a step for each anchor: the closest by lightness, with lighter anchors
 * always on lighter steps and no two anchors sharing a step.
 */
export function placeAnchors(anchors: string[]): Map<number, string> {
    const unique = [...new Set(anchors.map(a => a.toUpperCase()))]
    if (unique.length > SCALE_STEPS.length) {
        throw new Error(`A scale holds at most ${SCALE_STEPS.length} anchors, got ${unique.length}`)
    }
    const sorted = unique
        .map(hex => ({ hex, l: hexToHsl(hex)[2] }))
        .sort((a, b) => b.l - a.l)
    const targets = SCALE_STEPS.map(step => SCALE_LIGHTNESS[step])
    const nearest = (l: number) =>
        targets.reduce((best, t, i) => (Math.abs(t - l) < Math.abs(targets[best]! - l) ? i : best), 0)

    const index = sorted.map(a => nearest(a.l))
    const last = SCALE_STEPS.length - 1
    // Push forward so each anchor is darker than the one before…
    for (let i = 1; i < index.length; i++) index[i] = Math.max(index[i]!, index[i - 1]! + 1)
    // …and back so the darkest ones still fit on the scale.
    for (let i = index.length - 1; i >= 0; i--) {
        index[i] = Math.min(index[i]!, last - (index.length - 1 - i), i < index.length - 1 ? index[i + 1]! - 1 : last)
    }
    return new Map(sorted.map((a, i) => [index[i]!, a.hex]))
}

/** Builds an 11-step scale that contains every anchor exactly. */
export function makeScale(anchors: string[]): ColorScale {
    const placed = placeAnchors(anchors)
    const anchorIndexes = [...placed.keys()].sort((a, b) => a - b)
    const scale = {} as ColorScale

    SCALE_STEPS.forEach((step, i) => {
        const fixed = placed.get(i)
        if (fixed) {
            scale[step] = { hex: fixed, anchor: true }
            return
        }
        const above = anchorIndexes.filter(a => a < i).pop()
        const below = anchorIndexes.find(a => a > i)
        let hex: string
        if (above !== undefined && below !== undefined) {
            hex = mix(placed.get(above)!, placed.get(below)!, (i - above) / (below - above))
        } else {
            const [h, s] = hexToHsl(placed.get(above ?? below!)!)
            hex = hslToHex([h, s, SCALE_LIGHTNESS[step]])
        }
        scale[step] = { hex: hex.toUpperCase(), anchor: false }
    })
    return scale
}
