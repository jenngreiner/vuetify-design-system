import type { VuetifyOptions } from 'vuetify'
import { makeThemes } from '../theme'

/**
 * The design system's Vuetify options: themes and component defaults.
 * Themes are generated from the tokens in theme/tokens.ts.
 * Components and directives are not registered here; apps get them
 * through vite-plugin-vuetify's autoImport so only what's used is bundled.
 */
export const designSystemOptions: VuetifyOptions = {
    theme: {
        defaultTheme: 'dark',
        // Each theme includes tinted surfaces, primary/accent lighten-1/2 and
        // darken-1/2 variations (color="primary-lighten-1", bg-accent-darken-2),
        // and WCAG AA text colors for all of them. See theme/makeTheme.ts.
        themes: makeThemes(),
    },
    defaults: {
        // Flat app bar in the page background color. Opaque (not transparent)
        // so content doesn't show through it when the page scrolls.
        VAppBar: {
            color: 'background',
            elevation: 0,
        },
        // Pill-shaped buttons everywhere.
        VBtn: {
            rounded: 'pill',
        },
    },
}
