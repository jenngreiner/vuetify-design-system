import type { App, Plugin } from 'vue'
import { createVuetify, type VuetifyOptions } from 'vuetify'
import { designSystemOptions } from './options'
import { components as dsComponents } from '../components'

export interface DesignSystemOptions {
    /**
     * Extra Vuetify options. They are deep-merged over the design system's
     * themes and defaults, so you only pass what you want to change, e.g.
     * `{ theme: { defaultTheme: 'coastalMistLight' } }`.
     */
    vuetify?: VuetifyOptions
    /** Register the Ds* components globally (default: true). */
    registerComponents?: boolean
}

export type DesignSystemPlugin = Plugin & {
    /** The Vuetify instance, for use outside components (e.g. in tests). */
    vuetify: ReturnType<typeof createVuetify>
}

/**
 * Creates a Vue plugin that installs Vuetify with the design system's
 * themes and defaults, and registers the design system components.
 *
 *   createApp(App).use(createDesignSystem()).mount('#app')
 */
export function createDesignSystem(options: DesignSystemOptions = {}): DesignSystemPlugin {
    const { vuetify: overrides = {}, registerComponents = true } = options
    const vuetify = createVuetify(deepMerge(designSystemOptions, overrides))

    return {
        vuetify,
        install(app: App) {
            app.use(vuetify)
            if (registerComponents) {
                for (const [name, component] of Object.entries(dsComponents)) {
                    app.component(name, component)
                }
            }
        },
    }
}

type PlainObject = Record<string, unknown>

const isPlainObject = (v: unknown): v is PlainObject =>
    typeof v === 'object' && v !== null && Object.getPrototypeOf(v) === Object.prototype

/** Merges plain objects recursively; arrays and other values from `override` replace `base`. */
function deepMerge<T>(base: T, override: Partial<T>): T {
    if (!isPlainObject(base) || !isPlainObject(override)) {
        return (override ?? base) as T
    }
    const out: PlainObject = { ...base }
    for (const [key, value] of Object.entries(override)) {
        if (value === undefined) continue
        out[key] = isPlainObject(value) && isPlainObject(out[key])
            ? deepMerge(out[key], value)
            : value
    }
    return out as T
}
