<template>
    <!--
        A title-screen menu. Items are real links (or buttons, without `to`), so Tab,
        Enter, middle-click and screen readers work as usual; ↑/↓, Home and End move
        between them too. Hover and focus share one selected item.
    -->
    <nav class="ds-game-menu" :aria-label="label" @keydown="onKeydown">
        <ul class="ds-game-menu__list">
            <li v-for="(item, i) in items" :key="item.label">
                <component :is="tagFor(item)" v-bind="linkProps(item)" :ref="(el: unknown) => setItemRef(el, i)"
                    class="ds-game-menu__item" :class="{ 'ds-game-menu__item--selected': i === selected }"
                    @mouseenter="selected = i" @focus="selected = i" @click="emit('select', item, i)">
                    <span v-if="item.num" class="ds-game-menu__num" aria-hidden="true">{{ item.num }}</span>
                    <span class="ds-game-menu__verb">{{ item.verb }}</span>
                    <span class="ds-game-menu__label">{{ item.label }}</span>
                    <VIcon icon="mdi-arrow-right" class="ds-game-menu__arrow" aria-hidden="true"></VIcon>
                </component>
            </li>
        </ul>
    </nav>
</template>

<script setup lang="ts">
import { getCurrentInstance, type Component } from 'vue'
import { VIcon } from 'vuetify/components/VIcon'
import '../styles/tokens.css'

export interface DsGameMenuItem {
    /** Big action word, e.g. "Start". */
    verb: string
    /** What it opens, e.g. "Projects". */
    label: string
    /** Small number shown first, e.g. "01". Decorative. */
    num?: string
    /** Where it goes: a route (needs vue-router) or a URL. Without it the item is a button. */
    to?: string | Record<string, unknown>
}

const props = withDefaults(defineProps<{
    items: DsGameMenuItem[]
    /** Accessible name of the navigation landmark. */
    label?: string
}>(), {
    label: 'Main menu',
})

/** Index of the selected item (hovered, focused or moved to with the arrow keys). */
const selected = defineModel<number>('selected', { default: 0 })

const emit = defineEmits<{ select: [item: DsGameMenuItem, index: number] }>()

// Use RouterLink when the app has vue-router; plain links or buttons otherwise.
const routerLink = getCurrentInstance()?.appContext.components.RouterLink as Component | undefined
const tagFor = (item: DsGameMenuItem) => (item.to === undefined ? 'button' : routerLink ?? 'a')
const linkProps = (item: DsGameMenuItem) => {
    if (item.to === undefined) return { type: 'button' }
    if (routerLink) return { to: item.to }
    return { href: typeof item.to === 'string' ? item.to : undefined }
}

const itemEls: HTMLElement[] = []
function setItemRef(el: unknown, index: number) {
    const node = (el as { $el?: unknown } | null)?.$el ?? el
    if (node instanceof HTMLElement) itemEls[index] = node
}

/** Selects an item and moves keyboard focus to it. */
function focusItem(index: number) {
    const count = props.items.length
    if (!count) return
    // Use the local index: with a parent v-model, `selected` only updates on the next render.
    const next = ((index % count) + count) % count
    selected.value = next
    itemEls[next]?.focus()
}

function onKeydown(event: KeyboardEvent) {
    const moves: Record<string, () => number> = {
        ArrowDown: () => selected.value + 1,
        ArrowUp: () => selected.value - 1,
        Home: () => 0,
        End: () => props.items.length - 1,
    }
    const move = moves[event.key]
    if (!move) return
    event.preventDefault()
    focusItem(move())
}

defineExpose({ focusItem })
</script>

<style scoped>
.ds-game-menu__list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: var(--ds-game-menu-gap);
}

.ds-game-menu__item {
    display: flex;
    align-items: center;
    gap: var(--ds-game-menu-item-gap);
    width: 100%;
    min-height: 60px;
    padding: 8px var(--ds-game-menu-item-padding);
    border-radius: var(--ds-game-menu-item-radius);
    color: inherit;
    text-decoration: none;
    text-align: start;
    font: inherit;
    background: transparent;
    border: 0;
    cursor: pointer;
    transition-property: background-color, color, transform;
    transition-duration: var(--ds-game-menu-item-duration);
    transition-timing-function: var(--ds-game-menu-item-easing);
}

.ds-game-menu__item--selected {
    background: var(--ds-game-menu-item-selected-background);
    color: rgb(var(--v-theme-on-primary));
    transform: translateX(var(--ds-game-menu-item-shift));
}

.ds-game-menu__item:focus-visible {
    outline: 3px solid rgb(var(--v-theme-accent));
    outline-offset: 3px;
}

.ds-game-menu__num {
    width: 22px;
    font-size: 0.8125rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
}

.ds-game-menu__verb {
    min-width: 112px;
    font-size: 1.5rem;
    font-weight: 800;
    line-height: 1.1;
}

.ds-game-menu__label {
    flex: 1;
    font-weight: 500;
}

.ds-game-menu__arrow {
    visibility: hidden;
}

.ds-game-menu__item--selected .ds-game-menu__arrow {
    visibility: visible;
}

/* Narrow screens: smaller verbs so labels fit on one line. */
@media (max-width: 480px) {
    .ds-game-menu__item {
        gap: var(--ds-space-inset-sm);
        min-height: 52px;
    }

    .ds-game-menu__verb {
        min-width: 92px;
        font-size: 1.25rem;
    }

    .ds-game-menu__label {
        font-size: 0.875rem;
    }
}

@media (prefers-reduced-motion: reduce) {
    .ds-game-menu__item {
        transition: none;
    }
}
</style>
