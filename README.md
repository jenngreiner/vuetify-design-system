# vuetify-design-system

A themeable design system for [Vuetify 3](https://vuetifyjs.com/): color tokens, generated
light/dark themes that meet WCAG AA contrast, an app-wide theme preference, SASS overrides,
and a few reusable components.

It's used by two apps:

- [jenn-greiner](https://github.com/jenngreiner/jenn-greiner): my portfolio site, which
  showcases the library
- [design-system-usage](https://github.com/jenngreiner/design-system-usage): a usage guide

## What's in it

- **Theme tokens.** Six theme families (Base, Forest Dawn, Desert Bloom, Coastal Mist,
  Lavender Fields, Harvest Gold), each with a light and dark palette, in
  [`theme/tokens.ts`](theme/tokens.ts).
- **Generated themes.** `makeTheme()` turns a palette into a full Vuetify theme with tinted
  surfaces, `lighten-1/2` and `darken-1/2` variations of primary and accent, and an `on-*`
  text color for every color that passes WCAG AA (4.5:1). That's 240 text/background pairs,
  all passing.
- **App-wide theme preference.** `useThemePreference()` and `<DsThemeSwitcher>` change the
  theme family and light/dark mode for the whole app. The choice is saved to localStorage, and
  the mode follows the OS setting until the user picks one.
- **SASS settings.** [`styles/settings.scss`](styles/settings.scss) sets the Figtree font, an
  8px base corner radius (16px for cards) and sentence-case buttons.
- **Components:** `DsProjectCard`, `DsThemeSwitcher` and `DsContrastBadge`.

## Install

The library ships TypeScript and `.vue` source with no build step, and isn't on npm yet.
Clone it next to your app and install it from the folder:

```bash
git clone https://github.com/jenngreiner/vuetify-design-system.git
cd vuetify-design-system && npm install
```

In your app:

```bash
npm install ../vuetify-design-system vuetify vite-plugin-vuetify sass @mdi/font
```

`vue`, `vuetify` and `sass` are peer dependencies, so the app provides them.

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
      styles: { configFile: '../vuetify-design-system/styles/settings.scss' },
    }),
  ],
  resolve: {
    // The library is linked, so make sure it and the app share one Vue and one Vuetify.
    dedupe: ['vue', 'vuetify'],
  },
  server: {
    // Let the dev server serve the library's font files.
    fs: { allow: [searchForWorkspaceRoot(process.cwd()), '../vuetify-design-system'] },
  },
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

## Project layout

```
components/   Ds* components
plugins/      createDesignSystem() and the default Vuetify options
styles/       settings.scss (SASS variables) and fonts.css
theme/        tokens, makeTheme(), color helpers, theme preference
tests/        snapshot tests of everything the library outputs
index.ts      package entry
```

## Tests

```bash
npm test
```

Snapshot tests record everything the design system produces, so a refactor
can prove it changes nothing visible:

- every theme (all families, light and dark, every color and on-color)
- theme builder output for a set of sample colors
- the component defaults in `plugins/options.ts`
- every Vuetify SASS setting as it resolves with `styles/settings.scss`,
  including derived values like the `rounded` scale
  (`tests/__snapshots__/sass-settings.txt`, one setting per line)

A failing snapshot means the output changed. Read the diff; if the change is
intended, update the snapshots with `npm test -- -u` and commit them with the
change. Upgrading Vuetify will also change the SASS snapshot, which shows
exactly which of its defaults moved.
