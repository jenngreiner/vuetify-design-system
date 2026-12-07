<template>
    <!-- Extra attributes (width, max-width, variant, to, class...) fall through to v-card -->
    <v-card :color="color" class="ds-project-card" :class="`ds-project-card--${orientation}`">
        <div :class="{ 'd-flex h-100': isHorizontal }">
            <div v-if="hasMedia" class="ds-project-card__media flex-shrink-0"
                :style="isHorizontal ? { width: toUnit(mediaWidth) } : undefined">
                <slot name="media">
                    <v-img :src="image" :alt="imageAlt" :height="isHorizontal ? '100%' : mediaHeight" cover></v-img>
                </slot>
            </div>

            <div class="d-flex flex-column flex-grow-1">
                <v-card-title>
                    <slot name="title">{{ title }}</slot>
                </v-card-title>
                <v-card-text v-if="description || slots.default">
                    <slot>{{ description }}</slot>
                </v-card-text>
                <v-card-actions v-if="slots.actions">
                    <slot name="actions"></slot>
                </v-card-actions>
            </div>
        </div>
    </v-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { VCard, VCardActions, VCardText, VCardTitle } from 'vuetify/components/VCard'
import { VImg } from 'vuetify/components/VImg'

export type DsProjectCardOrientation = 'vertical' | 'horizontal'

const props = withDefaults(defineProps<{
    title?: string
    description?: string
    image?: string
    imageAlt?: string
    color?: string
    orientation?: DsProjectCardOrientation
    /** Image height in vertical layout */
    mediaHeight?: number | string
    /** Image width in horizontal layout */
    mediaWidth?: number | string
}>(), {
    orientation: 'vertical',
    imageAlt: '',
    mediaHeight: 200,
    mediaWidth: 100,
})

const slots = defineSlots<{
    media?(): any
    title?(): any
    default?(): any
    actions?(): any
}>()

const isHorizontal = computed(() => props.orientation === 'horizontal')
const hasMedia = computed(() => !!props.image || !!slots.media)

const toUnit = (v: number | string) => (typeof v === 'number' ? `${v}px` : v)
</script>

<style scoped>
.ds-project-card--horizontal .ds-project-card__media {
    min-height: 100px;
}
</style>
