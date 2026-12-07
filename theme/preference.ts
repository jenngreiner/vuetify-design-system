import { reactive } from 'vue'
import { themeFamilies, type ThemeFamilyName, type ThemeMode } from './tokens'

/**
 * The app-wide theme choice: a family plus a mode. Shared by every component
 * that calls useThemePreference(), and applied to Vuetify by
 * createDesignSystem().
 */
export interface ThemePreference {
    family: ThemeFamilyName
    mode: ThemeMode
    /**
     * 'system' while the mode follows the OS light/dark setting; becomes
     * 'user' once someone picks a mode, which is then saved.
     */
    modeSource: 'system' | 'user'
}

export const THEME_STORAGE_KEY = 'vuetify-design-system:theme'

export const themePreference = reactive<ThemePreference>({
    family: 'base',
    mode: 'dark',
    modeSource: 'system',
})

const isFamily = (v: unknown): v is ThemeFamilyName =>
    typeof v === 'string' && Object.prototype.hasOwnProperty.call(themeFamilies, v)

const isMode = (v: unknown): v is ThemeMode => v === 'light' || v === 'dark'

const darkQuery = () =>
    typeof window !== 'undefined' && window.matchMedia
        ? window.matchMedia('(prefers-color-scheme: dark)')
        : null

/** The OS light/dark setting, or `fallback` where it can't be read. */
export function systemMode(fallback: ThemeMode = 'dark'): ThemeMode {
    const q = darkQuery()
    return q ? (q.matches ? 'dark' : 'light') : fallback
}

/**
 * Calls `onChange` whenever the OS light/dark setting changes.
 * Returns a function that stops listening.
 */
export function watchSystemMode(onChange: (mode: ThemeMode) => void): () => void {
    const q = darkQuery()
    if (!q) return () => { }
    const listener = (e: MediaQueryListEvent) => onChange(e.matches ? 'dark' : 'light')
    q.addEventListener('change', listener)
    return () => q.removeEventListener('change', listener)
}

/**
 * Reads the saved preference. Anything missing or invalid falls back to
 * `defaults.family` and the OS setting (or `defaults.mode` without one).
 */
export function loadThemePreference(
    defaults: { family: ThemeFamilyName; mode: ThemeMode },
    storageKey: string | false = THEME_STORAGE_KEY,
): ThemePreference {
    let saved: { family?: unknown; mode?: unknown } = {}
    if (storageKey) {
        try {
            saved = JSON.parse(localStorage.getItem(storageKey) ?? '{}') ?? {}
        } catch {
            // No storage (private mode, SSR) or bad JSON: use defaults.
        }
    }
    return {
        family: isFamily(saved.family) ? saved.family : defaults.family,
        mode: isMode(saved.mode) ? saved.mode : systemMode(defaults.mode),
        modeSource: isMode(saved.mode) ? 'user' : 'system',
    }
}

/** Saves the family, and the mode only if the user picked it. */
export function saveThemePreference(
    pref: ThemePreference,
    storageKey: string | false = THEME_STORAGE_KEY,
): void {
    if (!storageKey) return
    try {
        localStorage.setItem(storageKey, JSON.stringify({
            family: pref.family,
            ...(pref.modeSource === 'user' ? { mode: pref.mode } : {}),
        }))
    } catch {
        // Storage full or unavailable: the choice still applies this visit.
    }
}
