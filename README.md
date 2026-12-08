# vuetify-design-system

A themeable design system for [Vuetify 3](https://vuetifyjs.com/): color tokens, generated
light/dark themes that meet WCAG AA contrast, an app-wide theme preference, SASS overrides,
and a few reusable components.

It's used by two apps:

- [jenn-greiner](https://github.com/jenngreiner/jenn-greiner): my portfolio site, which
  showcases the library
- [design-system-usage](https://github.com/jenngreiner/design-system-usage): a usage guide

## What's in it

- **Layered design tokens.** W3C Design Tokens files in [`tokens/`](tokens): primitive color
  scales, and a semantic layer that says what each color means in each of six theme families
  (Base, Forest Dawn, Desert Bloom, Coastal Mist, Lavender Fields, Harvest Gold), light and
  dark. See [Design tokens](#design-tokens).
- **Generated themes.** `makeTheme()` turns a palette into a full Vuetify theme with tinted
  surfaces, `lighten-1/2` and `darken-1/2` variations of primary and accent, and an `on-*`
  text color for every color that passes WCAG AA (4.5:1). That's 240 text/background pairs,
  all passing.
- **App-wide theme preference.** `useThemePreference()` and `<DsThemeSwitcher>` change the
  theme family and light/dark mode for the whole app. The choice is saved to localStorage, and
  the mode follows the OS setting until the user picks one.
- **SASS settings and component defaults**, generated from the tokens: the Figtree font, an
  8px base corner radius (16px for cards), sentence-case pill buttons and a flat app bar.
- **Components:** `DsGameMenu`, `DsControlLegend`, `DsProjectCard`, `DsThemeSwitcher` and
  `DsContrastBadge`.

## Install

```bash
npm install vuetify-design-system vuetify vite-plugin-vuetify sass @mdi/font
```

`vue`, `vuetify` and `sass` are peer dependencies, so the app provides them. The package ships
TypeScript, `.vue` and `.tokens.json` source with no build step, so it's meant for Vite apps
(which compile it) with `resolveJsonModule` on in `tsconfig` (the default in
`@vue/tsconfig`).

**Working on the library and an app together:** clone it next to the app and install it from
the folder instead (`npm install ../vuetify-design-system`), then add the `resolve.dedupe` and
`server.fs.allow` lines shown below.

## Set up an app

**vite.config.ts**

```ts
import { defineConfig, searchForWorkspaceRoot } from 'vite'
import vue from '@vitejs/plugin-vue'
import vuetify from 'vite-plugin-vuetify'

export default defineConfig({
  plugins: [
    vue(),
    vuetify({
      autoImport: true,
      // Use the design system's SASS variables (font, radius, buttons).
      styles: { configFile: 'node_modules/vuetify-design-system/styles/settings.scss' },
    }),
  ],
  // The library ships .vue/.ts source: let the Vue plugin compile it rather than
  // pre-bundling it, so new versions and local checkouts aren't served from a stale cache.
  optimizeDeps: { exclude: ['vuetify-design-system'] },
  // Only needed when the library is installed from a local folder:
  // resolve: { dedupe: ['vue', 'vuetify'] },
  // server: { fs: { allow: [searchForWorkspaceRoot(process.cwd()), '../vuetify-design-system'] } },
})
```

**main.ts**

```ts
import { createApp } from 'vue'
import 'vuetify/styles'
import 'vuetify-design-system/styles/fonts.css'
import '@mdi/font/css/materialdesignicons.css'
import { createDesignSystem } from 'vuetify-design-system'
import App from './App.vue'

createApp(App).use(createDesignSystem()).mount('#app')
```

If TypeScript complains about the `vuetify/styles` import, add a `src/env.d.ts` with
`declare module 'vuetify/styles'`.

## `createDesignSystem(options?)`

Installs Vuetify with the design system's themes and component defaults, registers the `Ds*`
components, and turns on the app-wide theme preference.

| Option | Default | What it does |
| --- | --- | --- |
| `vuetify` | `{}` | Extra Vuetify options, deep-merged over the design system's, e.g. `{ defaults: { VBtn: { variant: 'flat' } } }` |
| `registerComponents` | `true` | Register `DsProjectCard`, `DsThemeSwitcher` and `DsContrastBadge` globally |
| `themePreference` | on | `{ defaultFamily, defaultMode, storageKey }`, or `false` to manage the theme yourself |

The returned plugin also has a `vuetify` property with the Vuetify instance, for use outside
components (for example in tests).

## Design tokens

Tokens are in three layers. Each layer only points at the one below it, so a new brand or mode
changes the semantic layer and nothing above it.

| Layer | Says | Examples | Where |
|---|---|---|---|
| Primitive | what a value *is* | `color.forestDawn.pine.700` = `#3B7A57`, `radius.lg` = `16px`, `space.4` = `16px` | `tokens/primitives/` |
| Semantic | what it *means* | `color.primary` → `{color.forestDawn.pine.700}`, `radius.container` → `{radius.lg}` | `tokens/semantic/<family>.tokens.json` (light and dark), `status.tokens.json`, `foundation.tokens.json` |
| Component | where it's *used* | `card.radius` → `{radius.container}`, `appBar.background` → `{color.background}` | `tokens/components/` |

Some theme colors are calculated by rules instead of picked: `surface` is the background, 60%
of the way to white. See `surfaceRules`, `variationRules` and `ON_COLOR_RULE` in
`theme/makeTheme.ts`.

**Generated files.** `npm run tokens` writes these from the token files; don't edit them by hand:

- `styles/settings.scss`: Vuetify SASS settings, each commented with the token chain it comes
  from (`card.radius → radius.container → radius.lg`)
- `plugins/defaults.ts`: Vuetify component defaults (pill buttons, flat app bar)
- `styles/tokens.css`: every token as a `--ds-*` CSS variable, with the layers kept as
  `var()` references (`--ds-card-radius: var(--ds-radius-container)`); theme colors use
  Vuetify's `--v-theme-*` so they follow the active theme. Import
  `vuetify-design-system/styles/tokens.css` to use them in plain CSS.

A token says where it goes with a `ds.vuetify` extension: `{ "sass": "card-border-radius" }`,
`{ "rounded": "lg" }` for a step of Vuetify's rounded scale, or `{ "default": { "component":
"VBtn", "prop": "rounded", "as": "rounded" } }`. A test fails if a generated file is out of
date (`npm run tokens -- --check` reports the same).

Vuetify's own type scale, elevation shadows and other defaults aren't copied into tokens; the
design system keeps them as they are.

**Files** use the [W3C Design Tokens format](https://www.designtokens.org/): `$value`, `$type`
(inherited from the group), `$description`, and references written `{path.to.token}`. Tools like
Style Dictionary and Figma token plugins can read them.

**Color scales** run 50–950. The hand-picked theme colors are kept exactly as "anchors"
(marked `ds.anchor`) on the step nearest their lightness; the other steps are blended between
them. `makeScale(anchors)` builds a scale the same way.

**Reading tokens in code:**

```ts
import { resolveToken, themeTokens, traceToken } from 'vuetify-design-system'

traceToken('card.radius').map(t => `${t.path} (${t.layer})`)
// ['card.radius (component)', 'radius.container (semantic)', 'radius.lg (primitive)']  → '16px'

traceToken('appBar.background', 'forestDawn', 'dark').map(t => t.path)
// ['appBar.background', 'color.background', 'color.forestDawn.moss.900']  → '#1A2420'

resolveToken(themeTokens('coastalMist', 'dark'), 'color.background').value  // '#132B2A'
```

`flattenTokens`, `mergeTokens`, `resolveAll` and `referenceOf` are exported for working with
any `.tokens.json` file.

**How tokens connect** (for docs and tools, like the portfolio's token tracer):

```ts
import { semanticChanges, tokenCatalog, tokenLayerCounts, tokenOutput, tokenUsage } from 'vuetify-design-system'

tokenUsage('radius.lg')
// { direct: ['radius.container'], components: ['card.radius', 'gameMenu.item.radius'] }

semanticChanges(['base', 'light'], ['forestDawn', 'dark'])
// [{ path: 'color.primary', from: 'color.base.green.800', to: 'color.forestDawn.pine.…' }, …]
// Only semantic tokens ever appear here: a theme switch never changes a component token.

tokenOutput(componentTokens.get('card.radius')!)
// { sass: 'card-border-radius', cssVar: '--ds-card-radius' }

tokenCatalog('base', 'light')  // every token with its layer and resolved value
tokenLayerCounts()             // { primitive: 287, semantic: 31, component: 17 }
```

**Adding a theme family:** add primitive scales for its colors, add
`tokens/semantic/<name>.tokens.json` with a `light` and a `dark` group pointing at them, and
register it in `semanticTokenFiles` in `theme/tokens.ts`. Tests check that every semantic color
is a reference to a primitive and that every theme defines the same colors.

## Theming

```vue
<script setup lang="ts">
import { useThemePreference } from 'vuetify-design-system'

const { family, mode, isDark, label, families, toggleMode } = useThemePreference()
</script>
```

`family`, `mode` and `isDark` are writable refs. Setting any of them changes the theme for the
whole app.

Every theme has these colors:

- `primary`, `accent`, `light`, `dark`, `background`
- `surface`, `surface-light`, `surface-variant`
- `primary-lighten-1/2`, `primary-darken-1/2`, `accent-lighten-1/2`, `accent-darken-1/2`
- `error`, `info`, `warning`, `success`
- an `on-*` text color for each of the above

Use them like any Vuetify theme color: `color="primary-darken-1"`, `class="bg-accent-lighten-2"`.

To build your own theme from a palette:

```ts
import { makeTheme } from 'vuetify-design-system'

const ocean = makeTheme(
  { primary: '#1F6F8B', accent: '#E07A5F', light: '#F4F1DE', dark: '#1B2A33', background: '#F7FAFB' },
  'light',
)
```

Color helpers are exported too: `contrastRatio`, `contrastLevel`, `mix`, `luminance`,
`bestContrast`, `hexToRgb`, `rgbToHex`, `hexToHsl`, `hslToHex`.

### Build a theme from one color

`deriveThemeFamily()` makes a whole family, light and dark, from a primary color. It uses the
primary as-is in light mode and a lighter version in dark mode. It tints the neutrals
(`light`, `dark`, `background`) toward the primary's hue and picks an accent from the color
wheel unless you pass one.

```ts
import { deriveThemeFamily, makeTheme, themeFamilyCode } from 'vuetify-design-system'

const ocean = deriveThemeFamily('Ocean', { primary: '#1F6F8B', accentStrategy: 'triadic' })
makeTheme(ocean.light, 'light')   // a Vuetify theme, AA text colors included
themeFamilyCode(ocean)            // source to paste into themeFamilies in tokens.ts
```

- `accentStrategy`: `'complementary'` (default), `'split'`, `'triadic'` or `'analogous'`.
  Pass `accent` instead to choose it yourself.
- Primary is also used for outlined buttons, links and focus rings, which need 3:1 against the
  background (`MIN_UI_CONTRAST`). `fitPrimaryContrast(color)` returns the nearest darker shade
  that reaches it.

The portfolio's Playground has an interactive theme builder built on these.

## Components

### `<DsProjectCard>`

A project card with a vertical or horizontal layout.

| Prop | Default | |
| --- | --- | --- |
| `orientation` | `'vertical'` | `'vertical'` or `'horizontal'` |
| `title`, `description` | | Text content |
| `image`, `imageAlt` | | Media image and its alt text |
| `color` | | Card color |
| `mediaHeight` | `200` | Image height in the vertical layout |
| `mediaWidth` | `100` | Image width in the horizontal layout |

Slots: `media`, `title`, `default`, `actions`. Other attributes (like `max-width`) pass
through to the `v-card`.

### `<DsThemeSwitcher>`

A theme family dropdown and a light/dark switch, wired to `useThemePreference()`.

| Prop | Default | |
| --- | --- | --- |
| `showFamily` | `true` | Show the family dropdown |
| `showMode` | `true` | Show the light/dark switch |
| `familyWidth` | `200` | Dropdown width (number in px, or any CSS width) |

### `<DsContrastBadge>`

Shows the WCAG contrast rating of a theme color against its text color, like `5.1:1 AA`.

| Prop | Default | |
| --- | --- | --- |
| `color` | | Theme color name (`'primary'`) or hex |
| `on` | the color's `on-*` | Text color to compare against |
| `size` | `'small'` | `'x-small'`, `'small'` or `'default'` |
| `status` | `false` | Fill the badge green/amber/red by result instead of outlining it |

### `<DsGameMenu>`

A title-screen menu: big verbs, the selected item filled with primary and slid to the right.
Items are real links (`RouterLink` when the app uses vue-router, otherwise `<a>`; a `<button>`
without `to`), so Tab, Enter, middle-click and screen readers work as usual. ↑/↓ (wrapping),
Home and End move between items, and hover and focus share one selected item. Styled with the
`gameMenu.*` component tokens.

```vue
<DsGameMenu v-model:selected="selected" :items="[
  { num: '01', verb: 'Start', label: 'Projects', to: '/projects' },
  { num: '02', verb: 'Explore', label: 'Field Guide', to: '/field-guide' },
]" />
```

| Prop / event | | |
| --- | --- | --- |
| `items` | | `{ verb, label, num?, to? }[]` |
| `v-model:selected` | `0` | Index of the selected item |
| `label` | `'Main menu'` | Accessible name of the `<nav>` |
| `@select` | | `(item, index)` when an item is clicked or activated |
| `focusItem(index)` | | Exposed: select an item and focus it (e.g. when coming back to the menu) |

### `<DsControlLegend>`

The keyboard controls as keycaps: ↑ ↓ Move · Enter Select · Esc Back. Pass `controls`
(`{ keys: string[], action: string }[]`) to change them.

## Project layout

```
components/   Ds* components
plugins/      createDesignSystem(), the Vuetify options, generated component defaults
styles/       generated settings.scss and tokens.css, and fonts.css
scripts/      npm run tokens: builds the generated files from tokens/
theme/        token resolver, makeTheme(), color scales and helpers, theme preference
tokens/       design tokens (W3C format): primitives/, semantic/, components/
tests/        snapshot tests of everything the library outputs
index.ts      package entry
```

## Releasing

1. Update the version: `npm version patch` (or `minor` / `major`). This commits and tags
   `vX.Y.Z`.
2. `git push --follow-tags`. The Release workflow runs the tests, checks the generated files
   and publishes to npm with provenance.

Publishing by hand also works (`npm publish`); `prepublishOnly` runs the same checks first.

## Tests

```bash
npm test
```

Snapshot tests record everything the design system produces, so a refactor
can prove it changes nothing visible:

- every theme (all families, light and dark, every color and on-color)
- theme builder output for a set of sample colors
- the component defaults in `plugins/options.ts`
- token layering rules: semantic tokens only point at primitives, component tokens only point
  at semantic tokens, and every theme defines the same colors
- generated files match the tokens
- every Vuetify SASS setting as it resolves with `styles/settings.scss`,
  including derived values like the `rounded` scale
  (`tests/__snapshots__/sass-settings.txt`, one setting per line)

A failing snapshot means the output changed. Read the diff; if the change is
intended, update the snapshots with `npm test -- -u` and commit them with the
change. Upgrading Vuetify will also change the SASS snapshot, which shows
exactly which of its defaults moved.
