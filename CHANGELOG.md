# Changelog

## Unreleased

## 0.5.6-alpha

### Added

- Tabs retain a configurable minimum width and move excess entries to a right-side menu, with typed selection, cancelable closing, keyboard navigation and automatic resize/content updates.
- `LsScroll` provides optional translucent overlay scrollbars without reserving content space, with drag/track/keyboard controls and automatic size updates. Existing CSS-only `.ls-scroll` behavior stays available.
- `LsExpand` supports an `inline` mode (`.ls-expand-inline`) for full-width, content-height disclosure panels in normal document flow.

### Changed

- Splitter handles stay transparent during hover and drag; only the centered short grip appears, including the keyboard focus indicator.
- Notification containers scroll only once their notices stop fitting, so short stacks no longer clip shadows, focus rings or overflowing actions.

### Fixed

- Checkbox hover and focus halos stay centered on the box without relying on label width or taking extra space in `.icon-only` mode.

## 0.5.5-alpha

### Added

- `LsNotify` displays viewport notifications at the top (default), bottom, sides, corners or center, with timers, persistent display, standard close buttons, hover/focus pause and shared position stacks.
- Notification types color the text; optional `html` messages and Vue content slots support custom layouts.
- Notifications queue by show time, merge repeated content with a count, expose `show()`/`close()`, and use a top-right close button with slower default transitions.
- Notifications accept leading icon names and custom icon slots; the four semantic demo styles use the matching built-in icons.

### Fixed

- Expand panel dimensions resolve `rem` and `em` tokens to pixels before animation; collapsed buttons remain visible and default open sizes follow the type scale.

## 0.5.4-alpha

### Added

- `LsDatePicker` with date, date-time and time modes, Chinese/English labels, adaptive popup placement, outside-click dismissal and compact calendar/time columns.
- Editable dropdowns support free text and option selection through `v-model`, alongside split, borderless, no-arrow and optional filled-triangle styles.
- Independent numeric-input spinner hover highlights, including slider-generated input fields.
- Public npm package distribution under the `alpha` tag.

### Changed

- Dropdown triggers use chevrons by default. Tooltip transitions combine fading and directional movement, including automatic placement.
- Generated component documentation and declarations describe the new modes and styles.

### Fixed

- Vue wrappers destroy enhanced DOM before unmounting; shared dialog, dropdown, menu, and window geometry listeners are released when the last instance is destroyed.
- `LsDialog` action payloads expose the cancelable event and `preventDefault()`. Closing via `v-model` also emits `close`.
- Dropdown triggers support disabled/enabled and simple/split layout changes. Disabled tabs cannot be selected or closed.
- Dropdown, menu, and tab values retain their numeric type and distinguish numbers from numeric strings.
- The named `Lapstyle` runtime export matches its declaration. Generated Vue declarations include typed events, slots, and global components.
- Version checks work without an unrelated scaffold checkout; explicit scaffold integration remains available through `LAPSTYLE_SCAFFOLD_ROOT`.

## 0.5.3-alpha

### Added

- `pnpm github-release` publishes a GitHub Release from the matching `CHANGELOG.md` section (`--all` backfills tagged versions).
- `LsTable` props `square` and `kv` (same as the CSS modifiers).

### Changed

- Mint and sky surfaces are paler (`--ls-bg` / `--ls-bg-elevated` / border).

### Removed

- `LsTable` `fill` / `.ls-table.fill`. The shell stays content-tall; use `max-height` on the shell when you need an internal scroll pane.

## 0.5.2-alpha

### Added

- Whole-app type scale: `data-ls-scale="sm|md|lg|xl"` on `<html>` (root 14/16/18/20px). Omit for the browser default (same as `md`). Kit sizes use `rem` so type, icons, and controls scale together.
- Semantic type tokens: `--ls-font-title` / `--ls-font-body` / `--ls-font-secondary` / `--ls-font-caption` (18/14/13/12px @ md). Use these for page prose so it follows `data-ls-scale`.

### Changed

- `LsTable`: default `table-layout` is `auto`. Opt into equal columns with `.fixed` / `fixed`.
- `LsTable`: the shell stays content-tall (`align-self: start`, `height: fit-content`). Opt into a stretching pane with `.fill` / `fill`.
- Kit component text (dialog, tabs, menu, table, card note, tooltip, …) uses the semantic `--ls-font-*` tokens instead of hardcoded rem.

## 0.5.1-alpha

### Added

- `LsMenuItem` / `LsMenuGroup` shorthand inside `LsMenu` (icons, `href`, group `open` as initial state).
- Expand Vue props: `openWidth`, `openHeight`, `expand`, `collapse`, `floatAnchor`, `title`, plus `#icon` / `#head` slots.
- `setSplitterSize` so `LsSplitter` `v-model` is pixels, not a CSS percentage.

### Changed

- `LsGroup` is now `LsBtnGroup` (`<ls-btn-group>`).
- Expand: animate in px, then settle to stretch; invalid expand/collapse pairs are normalized (with a warning).
- Menu caret matches the initial expanded state (`is-expanded` / `.sub[hidden]`).

### Fixed

- Splitter size waits until the host has room, so a hidden pane no longer reports `0`.

## 0.5.0-alpha

### Breaking (default path)

- **Vue is the default authoring path.** Import `Ls*` from `lapstyle/vue` or `app.use(LapstyleVue)`. Components own `enhance` / `destroy` on their root; apps should not call `enhance(document)` for page content.
- Package description and docs push Vue first. Class markup + `enhance()` remain the look / framework-free kernel.

### Added

- `lapstyle/vue` export: `LsBtn`, `LsDropdown`, `LsDialog`, `LsSlider`, `LsBtnDropdown`, `LsTabs` / `LsTab`, `LsProgress`, `LsExpand`, `LsMenu`, `LsSplitter`, `LsColorPicker`, `LsTooltip`, `LsInput`, `LsField`, `LsCheckbox`, `LsRadio`, `LsCard`, `LsTable`, `LsIcon`, `LsGroup`, and the `LapstyleVue` plugin.
- `peerDependencies.vue` `^3.4` (optional for CSS-only / enhance-only consumers).
- Official demo: per-component API tables (props / events / slots), Vue-first home copy, Playground copies Vue starters, REPL embeds `lapstyle/vue`.
- `create-lapstyle` registers `LapstyleVue` and demos `<ls-btn>`.
- Default `.ls-btn` (no color class) uses `--ls-accent` so it follows the current theme. `.gray` stays the fixed gray.
- AI-facing docs in `docs/` (`llms.txt`, `llms-full.txt`, per-component markdown) and real Vue prop types in `src/vue/index.d.ts`. Regenerated with `pnpm docs`.

### Kept

- Root `enhance()` / `destroy()` and all CSS class conventions for no-framework pages.
- Dialog / dropdown / tabs / menu open-close ownership inside enhance (from 0.4.1).

## 0.4.1-alpha

- `.ls-card.note` is a dashed, unfilled callout for hints and extra context.
- Menu selection is bold accent text with no fill. `.fill` opts into the active background. `.highlight` is removed.
- Draggable dialogs no longer jump on open, and dragging follows the pointer. Dialog open/close and drag live in one `dialog.js` module.
- `enhance()` opens and closes Dropdown, Button-dropdown, and Dialog (`data-ls-open`, backdrop, Esc, actions). Pages listen for `ls-menu:select` and `ls-dialog:action`.
- Tabs: `enhance()` switches tabs and emits `ls-tabs:change` / `ls-tabs:close` (cancelable).
- Menu icon rail: `data-ls-collapse="#id"` toggles `.collapsed`.
- Splitter handles use smooth SVG resize cursors, with the system cursor as fallback.
- A tooltip with `data-theme` uses that theme's elevated background and text.

## 0.4.0

- Added named themes: `mint`, `sky`, `pink`, `brown`, `amber` (`data-theme` on `<html>`).
- Table cells all have borders. The rounded frame stays on the shell. `.no-frame` drops the outer stroke, `.plain` drops every line, and `.hover` opts into a light row tint.
- Number inputs draw the spinner in `currentColor` and keep the caret the same height as the glyphs.
- Menu `.highlight` marks the selected item with bold accent text and no fill.
- Slider hides the marker-label row when there are no labels.
- Input, checkbox, radio, progress, splitter, and slider hovers follow `--ls-accent`.

## 0.3.1

- English is the default language for the README, package description, and official demo copy.

## 0.3.0

### Breaking

- Theme and surface CSS variables now use an `--ls-*` prefix (`--bg` → `--ls-bg`, `--color-blue` → `--ls-color-blue`). Unprefixed aliases are not provided.
- The main `lapstyle.js` entry no longer auto-runs `enhance(document)` or mounts `window.Lapstyle`. Use `import "lapstyle/auto"` for no-bundler pages (`<html data-ls-no-auto>` to opt out).
- JS is split into `src/js/*` modules. Component state lives in WeakMaps instead of `__ls*` properties on DOM nodes.

### Fixed

- Slider: arrow keys and Home/End follow `.reverse`; `change` on keyup only fires when the value actually changed.
- Slider: a sidecar input without an authored `type` is set to `number`.
- Dialog drag: offset is stored in `--ls-drag-x/y` instead of parsing `transform` with a regex.
- Splitter: hardcoded Chinese `aria-label`s removed; root binding is idempotent.
- `setSliderValue` no longer fires `change` on first init.
- d.ts now includes `export default`.

### Improved

- Popover menus share one window `resize` / `scroll` listener.
- `destroySlider` / `destroyProgress` remove library-injected DOM / role.
- Slider config is cached; surface z-index / tooltip / icon default tokens live in `tokens.css`.
- First `forced-colors` pass for checkbox, radio, and slider.
- `node:test` coverage for pure utility functions.

### Removed

- Unused tokens: `--accent`, `--expand-shadow*`, `--find-no-results`, `--icon-color*`, `--popover-hover`.

## 0.2.0

- Added table, progress, and expand.
- Sliders support a sidecar `.input` number field (horizontal / vertical).
- Menu popovers auto-flip; `.ls-card.ls-menu` is the surface.
- Size scale `.sm` / `.md` / `.lg` and `.dense`.
- Motion tokens can be tuned on the demo Custom page.
