<template>
    <!-- Changes the app-wide theme (see useThemePreference). Icons need @mdi/font. -->
    <div class="ds-theme-switcher d-flex align-center ga-3">
        <VSelect v-if="showFamily" v-model="family" :items="items" label="Theme" density="compact"
            variant="outlined" hide-details class="ds-theme-switcher__family" :style="{ width: toUnit(familyWidth) }">
            <template #selection="{ item }">
                <span class="ds-theme-switcher__dot mr-2" :style="{ background: item.raw.color }"></span>
                {{ item.title }}
            </template>
            <template #item="{ props: itemProps, item }">
                <VListItem v-bind="itemProps">
                    <template #prepend>
                        <span class="ds-theme-switcher__dot mr-3" :style="{ background: item.raw.color }"></span>
                    </template>
                </VListItem>
            </template>
        </VSelect>

        <div v-if="showMode" class="d-flex align-center ga-1">
            <VIcon icon="mdi-weather-sunny" color="primary" size="small"></VIcon>
            <VSwitch v-model="isDark" color="primary" inset hide-details density="compact"
                :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"></VSwitch>
            <VIcon icon="mdi-weather-night" color="primary" size="small"></VIcon>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { VIcon } from 'vuetify/components/VIcon'
import { VListItem } from 'vuetify/components/VList'
import { VSelect } from 'vuetify/components/VSelect'
import { VSwitch } from 'vuetify/components/VSwitch'
import { themeFamilies } from '../theme/tokens'
import { useThemePreference } from '../theme/useThemePreference'

withDefaults(defineProps<{
    /** Show the theme family dropdown. */
    showFamily?: boolean
    /** Show the light/dark switch. */
    showMode?: boolean
    /** Width of the family dropdown. */
    familyWidth?: number | string
}>(), {
    showFamily: true,
    showMode: true,
    familyWidth: 200,
})

const { family, mode, isDark, families } = useThemePreference()

// Each option shows its family's primary color in the current mode.
const items = computed(() => families.map(f => ({
    ...f,
    color: themeFamilies[f.value][mode.value].primary,
})))

const toUnit = (v: number | string) => (typeof v === 'number' ? `${v}px` : v)
</script>

<style scoped>
.ds-theme-switcher__dot {
    display: inline-block;
    flex: none;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    box-shadow: 0 0 0 1px rgba(var(--v-theme-on-surface), 0.25);
}
</style>
