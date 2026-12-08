import DsContrastBadge from './DsContrastBadge.vue'
import DsControlLegend from './DsControlLegend.vue'
import DsGameMenu from './DsGameMenu.vue'
import DsProjectCard from './DsProjectCard.vue'
import DsThemeSwitcher from './DsThemeSwitcher.vue'

export { DsContrastBadge, DsControlLegend, DsGameMenu, DsProjectCard, DsThemeSwitcher }
export type { DsControl } from './DsControlLegend.vue'
export type { DsGameMenuItem } from './DsGameMenu.vue'
export type { DsProjectCardOrientation } from './DsProjectCard.vue'

/** Every design system component, keyed by the name it is registered under. */
export const components = {
    DsContrastBadge,
    DsControlLegend,
    DsGameMenu,
    DsProjectCard,
    DsThemeSwitcher,
}
