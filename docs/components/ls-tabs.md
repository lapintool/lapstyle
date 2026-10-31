# LsTabs (`ls-tabs`)

Tab bar. v-model is the active LsTab value.

Import: `import { LsTabs } from "lapstyle/vue"` (or `app.use(LapstyleVue)`).

## Minimal usage

```vue
<ls-tabs v-model="tab">
  <ls-tab value="a" label="Overview" />
  <ls-tab value="b" label="Files" closable />
  <template #panels>
    <div class="panel" role="tabpanel">Panel for {{ tab }}</div>
  </template>
</ls-tabs>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `modelValue` | `string \| number \| null` | — | Active tab value |
| `minTabWidth` | `number \| string` | `7.5rem` | Minimum tab width; numbers are pixels, strings are CSS lengths. Prevents tabs from shrinking into unreadable close buttons. |
| `overflow` | `boolean` | `true` | Move tabs that do not fit into the right-side menu. false keeps native horizontal scrolling. |
| `overflowLabel` | `string` | `More tabs` | Accessible overflow-menu label; bind to the application language |
| `closeLabel` | `string` | `Close tab` | Accessible close-action label in the overflow menu |
| `barOnly` | `boolean` | `false` | Bar only, no panels region |
| `color` | `"" \| "blue" \| "cyan" \| "magenta" \| "green" \| "red" \| "yellow" \| "dark" \| "gray" \| "white" \| "black"` | `""` | Accent class on the bar |

### Events

| Name | Payload | Description |
| --- | --- | --- |
| `update:modelValue` | `string \| number` | Active tab changed |
| `change` | `{ value, tab, index }` | After switch |
| `close` | `{ value, tab, index, event }` | Close clicked; event.preventDefault() keeps the tab |

### Slots

| Name | Description |
| --- | --- |
| `default` | LsTab items (also #tabs) |
| `tabs` | Alias for tab items |
| `panels` | Tab panels |

### Pitfalls

- Tabs have a default minimum width of 7.5rem. Set min-tab-width to a pixel number or CSS length. Class markup uses data-min-tab-width or --ls-tabs-min-tab-width.
- When tabs do not fit, the right-side menu lists the overflow in original order, with selection and close actions. The active tab stays visible when there is room for at least one tab. A promoted active tab also remains in its original menu position, marked selected; reopening the menu reveals it. Menus are portaled outside clipping containers.
- Set overflow=false (data-tab-overflow=false for class markup) to keep native horizontal scrolling instead. Content and selection survive resize and overflow changes.
- Closing a menu entry emits the same cancelable close event with the original value, tab and index. When managing a Vue array, call event.preventDefault() in @close and remove the item from your array. No item DOM is moved into the menu.
- ResizeObserver tracks the bar, tab sizes and minimum-width probe; dynamic labels and tab additions/removals refresh automatically. refreshTabs(root) can also request a synchronous layout update.

## CSS root

`.ls-tabs` — look layer. Prefer the Vue tag in apps.

If this page is not enough, read `src/vue/LsTabs.vue` next. Do not copy class-only demo HTML unless you are on the framework-free path (`docs/enhance.md`).
