import type { VuetifyOptions } from 'vuetify'
import palette from '../styles/variables.module.scss'

/**
 * The design system's Vuetify options: themes and component defaults.
 * Components and directives are not registered here; apps get them
 * through vite-plugin-vuetify's autoImport so only what's used is bundled.
 */
export const designSystemOptions: VuetifyOptions = {
    theme: {
        defaultTheme: "dark",
        themes: {
            dark: {
                dark: true,
                colors: {
                    primary: palette.darkPrimary,
                    accent: palette.darkAccent,
                    dark: palette.darkDark,
                    light: palette.darkLight,
                    background: palette.darkBackground,
                    error: palette.error,
                    info: palette.info,
                    warning: palette.warning,
                    success: palette.success,
                }
            },
            light: {
                dark: false,
                colors: {
                    primary: palette.lightPrimary,
                    accent: palette.lightAccent,
                    dark: palette.lightDark,
                    light: palette.lightLight,
                    background: palette.lightBackground,
                    error: palette.error,
                    info: palette.info,
                    warning: palette.warning,
                    success: palette.success,
                }
            },
            // 🌲 Forest Dawn
            forestDawnLight: {
                dark: false,
                colors: {
                    primary: '#3B7A57',    // Forest green
                    accent: '#E3B778',     // Golden amber
                    light: '#F1E9D2',      // Pale sand
                    dark: '#2A3C32',       // Deep pine
                    background: '#F8F5EE', // Warm off-white
                    error: palette.error,
                    info: palette.info,
                    warning: palette.warning,
                    success: palette.success,
                }
            },
            forestDawnDark: {
                dark: true,
                colors: {
                    primary: '#7BCFA8',    // Soft mint green
                    accent: '#F1CB85',     // Warm gold
                    light: '#3C5243',      // Muted forest gray
                    dark: '#111F17',       // Deep evergreen
                    background: '#1A2420', // Forest night
                    error: palette.error,
                    info: palette.info,
                    warning: palette.warning,
                    success: palette.success,
                }
            },

            // 🏜️ Desert Bloom
            desertBloomLight: {
                dark: false,
                colors: {
                    primary: '#C27A48',    // Terracotta clay
                    accent: '#D86F52',     // Coral rose
                    light: '#F7E4C3',      // Pale sand
                    dark: '#7B4B27',       // Burnt umber
                    background: '#FCF7F2', // Soft beige
                    error: palette.error,
                    info: palette.info,
                    warning: palette.warning,
                    success: palette.success,
                }
            },
            desertBloomDark: {
                dark: true,
                colors: {
                    primary: '#E69B63',    // Warm clay orange
                    accent: '#FF8A65',     // Bright coral
                    light: '#4E3222',      // Dark clay
                    dark: '#1E130C',       // Earth shadow
                    background: '#2C1E15', // Desert dusk
                    error: palette.error,
                    info: palette.info,
                    warning: palette.warning,
                    success: palette.success,
                }   
            },

            // 🌊 Coastal Mist
            coastalMistLight: {
                dark: false,
                colors: {
                    primary: '#2E8C8A',    // Sea teal
                    accent: '#FFD68A',     // Sunlight gold
                    light: '#E8F5F3',      // Misty white
                    dark: '#1D4F4C',       // Deep sea
                    background: '#F4F8F7', // Coastal fog
                    error: palette.error,
                    info: palette.info,
                    warning: palette.warning,
                    success: palette.success,
                }
            },
            coastalMistDark: {
                dark: true,
                colors: {
                    primary: '#6ED1CE',    // Light teal
                    accent: '#FFE49E',     // Pale sunlight
                    light: '#294C4A',      // Muted teal-gray
                    dark: '#0D2524',       // Abyss teal
                    background: '#132B2A', // Ocean night
                    error: palette.error,
                    info: palette.info,
                    warning: palette.warning,
                    success: palette.success,
                }
            },

            // 🪻 Lavender Fields
            lavenderFieldsLight: {
                dark: false,
                colors: {
                    primary: '#8B6BAF',    // Soft lavender
                    accent: '#A2C379',     // Sage green
                    light: '#F4EFF8',      // Pale lilac
                    dark: '#4E3C6C',       // Deep violet
                    background: '#FAF8FB', // Soft white
                    error: palette.error,
                    info: palette.info,
                    warning: palette.warning,
                    success: palette.success,
                }   
            },
            lavenderFieldsDark: {
                dark: true,
                colors: {
                    primary: '#C8A6E4',    // Bright lavender
                    accent: '#B3D391',     // Soft sage
                    light: '#40304F',      // Dusky violet
                    dark: '#1E1328',       // Deep plum
                    background: '#24162F', // Lavender night
                    error: palette.error,
                    info: palette.info,
                    warning: palette.warning,
                    success: palette.success,
                }
            },

            // 🌾 Harvest Gold
            harvestGoldLight: {
                dark: false,
                colors: {
                    primary: '#CBA84E',    // Golden wheat
                    accent: '#7A553A',     // Rich cocoa
                    light: '#F5E9C8',      // Soft cream
                    dark: '#4B3824',       // Deep brown
                    background: '#FAF7F1', // Warm parchment
                    error: palette.error,
                    info: palette.info,
                    warning: palette.warning,
                    success: palette.success,
                }
            },
            harvestGoldDark: {
                dark: true,
                colors: {
                    primary: '#E3C869',    // Brighter gold
                    accent: '#9C7253',     // Toasted brown
                    light: '#3F2E1D',      // Soft shadow
                    dark: '#18110B',       // Deep cocoa
                    background: '#20170F', // Harvest night
                    error: palette.error,
                    info: palette.info,
                    warning: palette.warning,
                    success: palette.success,
                }
            }

        }
    },
    defaults: {
        VAppBar: {
            color: "transparent",
            elevation: 0,
            },  
        VBtn: {
            rounded: 'pill',   // <— globally make all buttons pill-shaped
            // You can also set other global defaults:
            // color: 'primary',
            // variant: 'flat',
            },  
    }
}
