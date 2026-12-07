import { watch, type App, type Plugin } from 'vue'
import { createVuetify, type VuetifyOptions } from 'vuetify'
import { designSystemOptions } from './options'
import { components as dsComponents } from '../components'
import { themeName } from '../theme/makeTheme'
import {
    loadThemePreference,
    saveThemePreference,
    themePreference,
    watchSystemMode,
} from '../theme/preference'
import type { ThemeFamilyName, ThemeMode } from '../theme/tokens'

export interface ThemePreferenceOptions {
    /** Family to start with when nothing is saved (default: 'base'). */
    defaultFamily?: ThemeFamilyName
    /** Mode to start with when nothing is saved and the OS setting can't be read (default: 'dark'). */
    defaultMode?: ThemeMode
    /** localStorage key, or false to not remember the choice. */
    storageKey?: string | false
}

export interface DesignSystemOptions {
    /**
     * Extra Vuetify options. They are deep-merged over the design system's
     * themes and defaults, so you only pass what you want to change, e.g.
     * `{ defaults: { VBtn: { variant: 'flat' } } }`.
     */
    vuetify?: VuetifyOptions
    /** Register the Ds* components globally (default: true). */
    registerComponents?: boolean
    /**
     * App-wide theme preference (on by default): the theme set with
     * useThemePreference() or <DsThemeSwitcher> applies to the whole app, is
     * remembered between visits, and the mode follows the OS light/dark
     * setting until the user picks one. It decides the starting theme, so
     * use defaultFamily/defaultMode here rather than vuetify.theme.defaultTheme.
     * Pass false to manage the theme yourself.
     */
    themePreference?: ThemePreferenceOptions | false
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
    const prefOptions = options.themePreference === false ? null : options.themePreference ?? {}
    const vuetifyOptions = deepMerge(designSystemOptions, overrides)

    if (prefOptions) {
        Object.assign(themePreference, loadThemePreference(
            { family: prefOptions.defaultFamily ?? 'base', mode: prefOptions.defaultMode ?? 'dark' },
            prefOptions.storageKey,
        ))
        vuetifyOptions.theme = {
            ...vuetifyOptions.theme,
            defaultTheme: themeName(themePreference.family, themePreference.mode),
        }
    }

    const vuetify = createVuetify(vuetifyOptions)

    return {
        vuetify,
        install(app: App) {
            app.use(vuetify)
            if (registerComponents) {
                for (const [name, component] of Object.entries(dsComponents)) {
                    app.component(name, component)
                }
            }
            if (prefOptions) {
                // Preference -> Vuetify's global theme.
                const stopApply = watch(
                    () => themeName(themePreference.family, themePreference.mode),
                    name => vuetify.theme.change(name),
                )
                // Remember changes for the next visit.
                const stopSave = watch(
                    () => ({ ...themePreference }),
                    pref => saveThemePreference(pref, prefOptions.storageKey),
                )
                // Follow the OS setting until the user picks a mode.
                const stopSystem = watchSystemMode(mode => {
                    if (themePreference.modeSource === 'system') themePreference.mode = mode
                })
                app.onUnmount(() => {
                    stopApply()
                    stopSave()
                    stopSystem()
                })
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
