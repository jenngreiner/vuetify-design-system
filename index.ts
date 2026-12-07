import type { DsProjectCard } from './components'

export { createDesignSystem } from './plugins/createDesignSystem'
export type { DesignSystemOptions, DesignSystemPlugin } from './plugins/createDesignSystem'
export { designSystemOptions } from './plugins/options'
export * from './components'
export * from './theme'

// Types for the globally registered components, so <DsProjectCard> is
// type-checked in templates even without an import.
declare module 'vue' {
    export interface GlobalComponents {
        DsProjectCard: typeof DsProjectCard
    }
}
