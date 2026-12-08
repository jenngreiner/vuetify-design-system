<template>
    <!-- The keyboard controls, shown as keycaps: "↑ ↓ Move  Enter Select  Esc Back". -->
    <ul class="ds-control-legend text-body-2 text-medium-emphasis" :aria-label="label">
        <li v-for="control in controls" :key="control.action" class="ds-control-legend__item">
            <span class="ds-control-legend__keys">
                <kbd v-for="key in control.keys" :key="key" :aria-label="key === '↑' ? 'Up arrow' : key === '↓' ? 'Down arrow' : undefined">{{ key }}</kbd>
            </span>
            {{ control.action }}
        </li>
    </ul>
</template>

<script setup lang="ts">
import '../styles/tokens.css'

export interface DsControl {
    keys: string[]
    action: string
}

withDefaults(defineProps<{
    controls?: DsControl[]
    label?: string
}>(), {
    controls: () => [
        { keys: ['↑', '↓'], action: 'Move' },
        { keys: ['Enter'], action: 'Select' },
        { keys: ['Esc'], action: 'Back' },
    ],
    label: 'Keyboard controls',
})
</script>

<style scoped>
.ds-control-legend {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: var(--ds-space-stack-sm) var(--ds-space-stack-md);
}

.ds-control-legend__item {
    display: inline-flex;
    align-items: center;
    gap: var(--ds-space-inset-sm);
}

.ds-control-legend__keys {
    display: inline-flex;
    gap: 4px;
}

kbd {
    min-width: 28px;
    padding: 2px 8px;
    border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
    border-bottom-width: 2px;
    border-radius: var(--ds-radius-control);
    font: inherit;
    font-size: 0.8125rem;
    font-weight: 600;
    text-align: center;
    color: rgb(var(--v-theme-on-surface));
    background: rgb(var(--v-theme-surface));
}
</style>
