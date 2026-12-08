import type { DsContrastBadge, DsControlLegend, DsGameMenu, DsProjectCard, DsThemeSwitcher } from './components'

export { createDesignSystem } from './plugins/createDesignSystem'
export type { DesignSystemOptions, DesignSystemPlugin, ThemePreferenceOptions } from './plugins/createDesignSystem'
export { designSystemOptions } from './plugins/options'
export * from './components'
export * from './theme'

// Types for the globally registered components, so <DsProjectCard> etc. are
// type-checked in templates even without an import.
declare module 'vue' {
    export interface GlobalComponents {
        DsContrastBadge: typeof DsContrastBadge
        DsControlLegend: typeof DsControlLegend
        DsGameMenu: typeof DsGameMenu
        DsProjectCard: typeof DsProjectCard
        DsThemeSwitcher: typeof DsThemeSwitcher
    }
}
