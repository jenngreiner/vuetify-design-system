import { computed } from 'vue'
import { themeName, themeFamilyOptions } from './makeTheme'
import { themePreference } from './preference'
import { themeFamilies, type ThemeFamilyName, type ThemeMode } from './tokens'

/**
 * Read and change the app-wide theme from any component. Changes apply to the
 * whole app (createDesignSystem() keeps Vuetify's global theme in sync) and
 * are saved for the next visit.
 *
 *   const { family, isDark } = useThemePreference()
 *   family.value = 'coastalMist'
 *   isDark.value = false
 */
export function useThemePreference() {
    const family = computed<ThemeFamilyName>({
        get: () => themePreference.family,
        set: v => { themePreference.family = v },
    })

    const mode = computed<ThemeMode>({
        get: () => themePreference.mode,
        set: v => {
            themePreference.mode = v
            themePreference.modeSource = 'user'
        },
    })

    const isDark = computed<boolean>({
        get: () => mode.value === 'dark',
        set: v => { mode.value = v ? 'dark' : 'light' },
    })

    return {
        /** Selected family, e.g. 'forestDawn'. Writable. */
        family,
        /** 'light' or 'dark'. Writable; setting it stops following the OS. */
        mode,
        /** Writable boolean view of `mode`, handy for a v-switch. */
        isDark,
        /** True while the mode still follows the OS setting. */
        followsSystem: computed(() => themePreference.modeSource === 'system'),
        /** The active Vuetify theme name, e.g. 'forestDawnDark'. */
        name: computed(() => themeName(themePreference.family, themePreference.mode)),
        /** The active family's display label, e.g. 'Forest Dawn'. */
        label: computed(() => themeFamilies[themePreference.family].label),
        /** All families as { value, title }, for a v-select. */
        families: themeFamilyOptions,
        toggleMode: () => { isDark.value = !isDark.value },
    }
}
