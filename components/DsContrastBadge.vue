<template>
    <!-- WCAG contrast between a background and its text color. Icons need @mdi/font. -->
    <VChip v-if="result" class="ds-contrast-badge" :color="status ? chipColor : undefined" :size="size"
        :variant="status ? 'flat' : 'outlined'" label :prepend-icon="icon" :title="description"
        :aria-label="description">
        {{ shortRatio }}:1 {{ result.level }}
    </VChip>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useTheme } from 'vuetify'
import { VChip } from 'vuetify/components/VChip'
import { contrastLevel, contrastRatio } from '../theme/color'

const props = withDefaults(defineProps<{
    /** Background: a theme color name ('primary', 'surface-variant') or a hex color. */
    color: string
    /**
     * Text color: a theme color name or hex. Defaults to the theme's
     * `on-<color>` when `color` is a theme color name.
     */
    on?: string
    size?: 'x-small' | 'small' | 'default'
    /**
     * Fill the chip with success/warning/error by result. Off by default:
     * the outlined chip uses the surrounding text color, so it stays readable
     * on any colored background (e.g. inside a color swatch).
     */
    status?: boolean
}>(), {
    size: 'small',
    status: false,
})

// The nearest theme, so badges inside a v-theme-provider measure that theme.
const theme = useTheme()

const resolve = (value: string | undefined): string | undefined => {
    if (!value) return undefined
    if (value.startsWith('#')) return value
    return theme.current.value.colors[value] as string | undefined
}

const result = computed(() => {
    const background = resolve(props.color)
    const text = resolve(props.on ?? (props.color.startsWith('#') ? undefined : `on-${props.color}`))
    if (!background || !text) return null
    try {
        const ratio = contrastRatio(background, text)
        return { ratio, level: contrastLevel(ratio) }
    } catch {
        return null // not a hex color
    }
})

// Rounded down, so 4.48 shows as 4.4 (not 4.5) next to "AA Large".
const shortRatio = computed(() =>
    result.value ? (Math.floor(result.value.ratio * 10) / 10).toFixed(1) : '')

const chipColor = computed(() => {
    switch (result.value?.level) {
        case 'AAA':
        case 'AA':
            return 'success'
        case 'AA Large':
            return 'warning'
        default:
            return 'error'
    }
})

const icon = computed(() => {
    switch (result.value?.level) {
        case 'AAA':
        case 'AA':
            return 'mdi-check-circle'
        case 'AA Large':
            return 'mdi-alert'
        default:
            return 'mdi-close-circle'
    }
})

const description = computed(() => {
    if (!result.value) return ''
    const { ratio, level } = result.value
    const verdict = {
        'AAA': 'passes WCAG AAA for normal text',
        'AA': 'passes WCAG AA for normal text',
        'AA Large': 'passes WCAG AA for large text only',
        'Fail': 'fails WCAG AA',
    }[level]
    return `Contrast ${ratio.toFixed(2)}:1, ${verdict}`
})
</script>
