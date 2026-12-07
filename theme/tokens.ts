/**
 * Design tokens: the single source of truth for every color in the design
 * system. Themes are built from these by makeTheme(); nothing else in the
 * library should contain a hex value.
 */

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

/** Status colors, shared by every theme so meaning stays consistent. */
export const statusColors = {
    error: '#C75C5C',
    info: '#709BBF',
    warning: '#D79B3D',
    success: '#88B04B',
} as const

export const themeFamilies = {
    // The design system's own look. Its themes are named plain
    // "light" and "dark" (see themeName()).
    base: {
        label: 'Default',
        light: {
            primary: '#4D7C0F',
            accent: '#C2683B',
            light: '#F3EDE4',
            dark: '#3C2F2F',
            background: '#FAF8F3',
        },
        dark: {
            primary: '#84A98C',
            accent: '#B3562A',
            light: '#2B2B2B',
            dark: '#12130F',
            background: '#1A1C17',
        },
    },

    // 🌲 Forest Dawn
    forestDawn: {
        label: 'Forest Dawn',
        light: {
            primary: '#3B7A57',    // Forest green
            accent: '#E3B778',     // Golden amber
            light: '#F1E9D2',      // Pale sand
            dark: '#2A3C32',       // Deep pine
            background: '#F8F5EE', // Warm off-white
        },
        dark: {
            primary: '#7BCFA8',    // Soft mint green
            accent: '#F1CB85',     // Warm gold
            light: '#3C5243',      // Muted forest gray
            dark: '#111F17',       // Deep evergreen
            background: '#1A2420', // Forest night
        },
    },

    // 🏜️ Desert Bloom
    desertBloom: {
        label: 'Desert Bloom',
        light: {
            primary: '#C27A48',    // Terracotta clay
            accent: '#D86F52',     // Coral rose
            light: '#F7E4C3',      // Pale sand
            dark: '#7B4B27',       // Burnt umber
            background: '#FCF7F2', // Soft beige
        },
        dark: {
            primary: '#E69B63',    // Warm clay orange
            accent: '#FF8A65',     // Bright coral
            light: '#4E3222',      // Dark clay
            dark: '#1E130C',       // Earth shadow
            background: '#2C1E15', // Desert dusk
        },
    },

    // 🌊 Coastal Mist
    coastalMist: {
        label: 'Coastal Mist',
        light: {
            primary: '#2E8C8A',    // Sea teal
            accent: '#FFD68A',     // Sunlight gold
            light: '#E8F5F3',      // Misty white
            dark: '#1D4F4C',       // Deep sea
            background: '#F4F8F7', // Coastal fog
        },
        dark: {
            primary: '#6ED1CE',    // Light teal
            accent: '#FFE49E',     // Pale sunlight
            light: '#294C4A',      // Muted teal-gray
            dark: '#0D2524',       // Abyss teal
            background: '#132B2A', // Ocean night
        },
    },

    // 🪻 Lavender Fields
    lavenderFields: {
        label: 'Lavender Fields',
        light: {
            primary: '#8B6BAF',    // Soft lavender
            accent: '#A2C379',     // Sage green
            light: '#F4EFF8',      // Pale lilac
            dark: '#4E3C6C',       // Deep violet
            background: '#FAF8FB', // Soft white
        },
        dark: {
            primary: '#C8A6E4',    // Bright lavender
            accent: '#B3D391',     // Soft sage
            light: '#40304F',      // Dusky violet
            dark: '#1E1328',       // Deep plum
            background: '#24162F', // Lavender night
        },
    },

    // 🌾 Harvest Gold
    harvestGold: {
        label: 'Harvest Gold',
        light: {
            primary: '#CBA84E',    // Golden wheat
            accent: '#7A553A',     // Rich cocoa
            light: '#F5E9C8',      // Soft cream
            dark: '#4B3824',       // Deep brown
            background: '#FAF7F1', // Warm parchment
        },
        dark: {
            primary: '#E3C869',    // Brighter gold
            accent: '#9C7253',     // Toasted brown
            light: '#3F2E1D',      // Soft shadow
            dark: '#18110B',       // Deep cocoa
            background: '#20170F', // Harvest night
        },
    },
} satisfies Record<string, ThemeFamily>

export type ThemeFamilyName = keyof typeof themeFamilies
