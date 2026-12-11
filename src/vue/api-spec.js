/**
 * Vue component API spec — source of truth for AI docs, demo tables, and index.d.ts.
 * After edits: `node scripts/render-ai-docs.mjs`
 *
 * Not exported from `lapstyle/vue` (runtime). Import `lapstyle/vue/api-spec.js` if needed.
 */

/** @typedef {{ name: string, type: string, default?: string, required?: boolean, desc: string }} ApiProp */
/** @typedef {{ name: string, payload?: string, desc: string }} ApiEvent */
/** @typedef {{ name: string, desc: string }} ApiSlot */
/** @typedef {{
 *   name: string,
 *   tag: string,
 *   page: string,
 *   summary: string,
 *   cssRoot: string,
 *   minimal: string,
 *   props: ApiProp[],
 *   events: ApiEvent[],
 *   slots: ApiSlot[],
 *   patterns?: string[],
 * }} VueComponentSpec */

const COLOR =
  'Omit for theme accent. Else: blue | cyan | magenta | green | red | yellow | dark | gray | white | black';
const SIZE = 'sm | md | lg (empty = md)';
const VARIANT = 'fill | push | flat | ghost | outline (empty = outline)';
const COLOR_TYPE =
  '"" | "blue" | "cyan" | "magenta" | "green" | "red" | "yellow" | "dark" | "gray" | "white" | "black"';
const SIZE_TYPE = '"" | "sm" | "md" | "lg"';
const VARIANT_TYPE = '"" | "fill" | "push" | "flat" | "ghost" | "outline"';

/** @type {Record<string, VueComponentSpec>} */
export const vueComponents = {
  LsScroll: {
    name: "LsScroll", tag: "ls-scroll", page: "scrollbar",
    summary: "Scroll container with native scrollbars by default and optional translucent overlay controls that never reserve content space.",
    cssRoot: ".ls-scroll",
    minimal: `<ls-scroll overlay style="height: 180px; width: 320px; max-width: 100%">
  <p v-for="n in 20" :key="n">Scrollable line {{ n }}</p>
</ls-scroll>`,
    props: [
      { name: "overlay", type: "boolean", default: "false", desc: "Float translucent scrollbars over the content without changing viewport width or height" },
      { name: "verticalLabel", type: "string", default: '"Scroll vertically"', desc: "Accessible vertical scrollbar label; bind to the application language" },
      { name: "horizontalLabel", type: "string", default: '"Scroll horizontally"', desc: "Accessible horizontal scrollbar label; bind to the application language" },
    ],
    events: [{ name: "scroll", payload: "Event", desc: "Native viewport scroll event; event.target is the scrolling viewport" }],
    slots: [{ name: "default", desc: "Scrollable content" }],
    patterns: [
      "Set height or max-height on the component to constrain vertical scrolling. Content stays mounted when overlay changes.",
      "Overlay controls support dragging, track clicks, wheel, Arrow keys, PageUp/PageDown and Home/End. The native viewport preserves touch scrolling and keyboard scrolling.",
      "A template ref exposes viewport (HTMLElement) for scrollTop, scrollLeft, scrollTo() and scrollIntoView(), and refresh() for manual geometry updates. Resizes and content changes update automatically.",
      "Use --ls-scrollbar-size, --ls-scrollbar-overlay-alpha (0.35), --ls-scrollbar-overlay-hover-alpha (0.55), and --ls-scrollbar-fade-duration to customize the controls. Add padding inside the slot if content should avoid the overlaid thumb.",
      "The existing CSS-only .ls-scroll class retains native scrollbars. Framework-free overlay markup needs a viewport/content wrapper and enhance(); see docs/components/scrollbar.md.",
    ],
  },
  LsNotify: {
    name: "LsNotify", tag: "ls-notify", page: "notify",
    summary: "Viewport notification with timed or persistent display, a close button and shared position stacks.",
    cssRoot: ".ls-notify",
    minimal: `<ls-btn @click="open = true">Show message</ls-btn>
<ls-notify v-model="open" message="Changes saved" :timeout="3000" />`,
    props: [
      { name: "modelValue", type: "boolean", default: "false", desc: "Visibility (v-model)" },
      { name: "message", type: "string", default: '""', desc: "Message text; default slot overrides it" },
      { name: "icon", type: "string", default: '""', desc: "Leading LsIcon name, e.g. info, success, warning, error or close. Empty hides it; the icon slot overrides this prop." },
      { name: "html", type: "boolean", default: "false", desc: "Render message as HTML. Only pass trusted or sanitized HTML; the default slot still takes precedence. Caption remains plain text." },
      { name: "caption", type: "string", default: '""', desc: "Secondary text" },
      { name: "position", type: '"top" | "bottom" | "left" | "right" | "top-left" | "top-right" | "bottom-left" | "bottom-right" | "center"', default: '"top"', desc: "Viewport position; invalid values fall back to top" },
      { name: "timeout", type: "number", default: "3000", desc: "Milliseconds until dismissal; 0 or negative keeps the notification open" },
      { name: "closable", type: "boolean", default: "true", desc: "Show the standard LsBtn close button" },
      { name: "closeLabel", type: "string", default: '"Close"', desc: "Accessible close-button label; bind to the application language" },
      { name: "type", type: '"info" | "success" | "warning" | "error"', default: '"info"', desc: "Message text color; error uses role=alert, others role=status" },
      { name: "pauseOnHover", type: "boolean", default: "true", desc: "Pause remaining timeout while hovered; keyboard focus always pauses it" },
      { name: "group", type: "boolean | string", default: "true", desc: "Merge identical message/caption/HTML at the same position, regardless of type. false disables merging; a string provides an explicit group key. Slots only merge with an explicit key." },
    ],
    events: [
      { name: "update:modelValue", payload: "boolean", desc: "Visibility changed" },
      { name: "show", desc: "Notification opened" },
      { name: "close", payload: '"close" | "timeout" | "model"', desc: "Dismissal reason; model means the parent closed it" },
    ],
    slots: [{ name: "default", desc: "Custom message" }, { name: "icon", desc: "Custom SVG or icon component, wrapped in LsIcon; overrides icon" }, { name: "actions", desc: "Custom action buttons; slot exposes close()" }],
    patterns: [
      "Set timeout=0 for persistent messages and v-model=false to dismiss programmatically.",
      "Notifications teleport to body and stack at the same position. They use document-root theme tokens and do not block the page or steal focus.",
      "Import lapstyle/index.css once. Messages render as plain text by default; use html=true for HTML strings. Use the default slot for Vue components, bindings and event handlers.",
      "Messages stack in show order at every position. Repeated groups keep their original position and display a count. Closing a group dismisses all its members; a repeated message restarts the visible member's timeout.",
      "A template ref exposes show() and close(). Calling show() again while open increments its repeat count and restarts the timer. Assigning v-model=true to an already-open component does not trigger another show.",
      "The close button is at the top-right. Override --ls-notify-duration on the notification to customize the default 400ms fade/slide animation.",
      "Icons are optional and inherit the notification text color. For example: type=success icon=success. Custom icon fonts or SVGs can go in the icon slot.",
    ],
  },
  LsBtn: {
    name: "LsBtn",
    tag: "ls-btn",
    page: "button",
    summary: "Button. Props map to the same modifier classes as .ls-btn.",
    cssRoot: ".ls-btn",
    minimal: `<ls-btn color="blue">Save</ls-btn>
<ls-btn color="cyan" variant="fill">Fill</ls-btn>
<ls-btn size="sm" dense>Dense</ls-btn>`,
    props: [
      { name: "color", type: COLOR_TYPE, default: '""', desc: COLOR },
      { name: "variant", type: VARIANT_TYPE, default: '""', desc: VARIANT },
      { name: "size", type: SIZE_TYPE, default: '""', desc: SIZE },
      { name: "dense", type: "boolean", default: "false", desc: "Compact padding" },
      { name: "rounded", type: "boolean", default: "false", desc: "Pill radius" },
      { name: "round", type: "boolean", default: "false", desc: "Circle" },
      { name: "icon", type: "boolean", default: "false", desc: "Square icon button" },
      { name: "stack", type: "boolean", default: "false", desc: "Icon above, label below" },
      { name: "noCaps", type: "boolean", default: "false", desc: "Disable uppercase" },
      { name: "type", type: "string", default: '"button"', desc: "Native button type" },
      { name: "disabled", type: "boolean", default: "false", desc: "Disabled state" },
      { name: "href", type: "string", default: '""', desc: "Render as <a> when set" },
      { name: "tag", type: "string", default: '"button"', desc: 'Root tag; "a" also forces a link' },
    ],
    events: [{ name: "click", payload: "MouseEvent", desc: "Native click (bubbles)" }],
    slots: [{ name: "default", desc: "Label, icons" }],
  },
  LsBtnGroup: {
    name: "LsBtnGroup",
    tag: "ls-btn-group",
    page: "btngroup",
    summary: "Join adjacent buttons into one group.",
    cssRoot: ".ls-btn-group",
    minimal: `<ls-btn-group>
  <ls-btn>One</ls-btn>
  <ls-btn>Two</ls-btn>
</ls-btn-group>`,
    props: [
      { name: "spread", type: "boolean", default: "false", desc: "Equal-width children" },
      { name: "outline", type: "boolean", default: "false", desc: "Shared outline on the group" },
      { name: "vertical", type: "boolean", default: "false", desc: "Stack vertically" },
      { name: "dense", type: "boolean", default: "false", desc: "Compact padding" },
    ],
    events: [],
    slots: [{ name: "default", desc: "ls-btn (or other) children" }],
  },
  LsBtnDropdown: {
    name: "LsBtnDropdown",
    tag: "ls-btn-dropdown",
    page: "btngroup",
    summary: "Menu button: simple (one trigger) or split (main + arrow).",
    cssRoot: ".ls-btn-dropdown",
    minimal: `<ls-btn-dropdown color="blue" label="Actions">
  <button type="button" class="item" data-value="new"><span class="label">New</span></button>
</ls-btn-dropdown>`,
    props: [
      { name: "split", type: "boolean", default: "false", desc: "Main button + separate arrow" },
      { name: "color", type: COLOR_TYPE, default: '""', desc: COLOR },
      { name: "variant", type: VARIANT_TYPE, default: '""', desc: VARIANT },
      { name: "size", type: SIZE_TYPE, default: '""', desc: SIZE },
      { name: "dense", type: "boolean", default: "false", desc: "Compact padding" },
      { name: "label", type: "string", default: '""', desc: "Optional trigger text when #label is empty" },
      { name: "arrow", type: '"chevron" | "triangle"', default: '"chevron"', desc: "Down chevron or filled triangle" },
      { name: "borderless", type: "boolean", default: "false", desc: "Remove the trigger's outer border" },
      { name: "noArrow", type: "boolean", default: "false", desc: "Hide the dropdown icon; can combine with borderless" },
      { name: "disabled", type: "boolean", default: "false", desc: "Disabled state" },
    ],
    events: [
      { name: "select", payload: "{ value, label, item }", desc: "Menu leaf selected" },
      { name: "click", payload: "MouseEvent", desc: "Main button click when split" },
    ],
    slots: [
      { name: "default", desc: "Menu .item buttons" },
      { name: "label", desc: "Trigger label" },
    ],
  },
  LsInput: {
    name: "LsInput",
    tag: "ls-input",
    page: "input",
    summary: "Text field with v-model.",
    cssRoot: ".ls-input",
    minimal: `<ls-input v-model="name" placeholder="Enter a name" />`,
    props: [
      { name: "modelValue", type: "string | number", default: '""', desc: "v-model" },
      { name: "type", type: "string", default: '"text"', desc: "Native input type" },
      { name: "size", type: SIZE_TYPE, default: '""', desc: SIZE },
      { name: "dense", type: "boolean", default: "false", desc: "Compact padding" },
      { name: "outlined", type: "boolean", default: "false", desc: "Outline look" },
      { name: "filled", type: "boolean", default: "false", desc: "Filled look" },
      { name: "borderless", type: "boolean", default: "false", desc: "No border" },
      { name: "clearable", type: "boolean", default: "false", desc: "Reserved; not yet wired in the wrapper" },
      { name: "placeholder", type: "string", default: '""', desc: "Placeholder" },
      { name: "disabled", type: "boolean", default: "false", desc: "Disabled" },
      { name: "readonly", type: "boolean", default: "false", desc: "Read-only" },
      { name: "autocomplete", type: "string", default: '"off"', desc: "autocomplete attribute" },
    ],
    events: [{ name: "update:modelValue", payload: "string | number", desc: "v-model" }],
    slots: [],
  },
  LsField: {
    name: "LsField",
    tag: "ls-field",
    page: "input",
    summary: "Label wrapper around a control (usually ls-input).",
    cssRoot: ".ls-field",
    minimal: `<ls-field label="Name">
  <ls-input v-model="name" />
</ls-field>`,
    props: [
      { name: "label", type: "string", default: '""', desc: "Label text" },
      { name: "size", type: SIZE_TYPE, default: '""', desc: SIZE },
      { name: "forId", type: "string", default: '""', desc: "for= on the label" },
    ],
    events: [],
    slots: [
      { name: "default", desc: "Control inside the field" },
      { name: "label", desc: "Custom label" },
    ],
  },
  LsRadio: {
    name: "LsRadio",
    tag: "ls-radio",
    page: "radio",
    summary: "Radio with shared v-model across the group.",
    cssRoot: ".ls-radio",
    minimal: `<ls-radio v-model="choice" value="a" label="Option A" name="demo" />
<ls-radio v-model="choice" value="b" label="Option B" name="demo" />`,
    props: [
      { name: "modelValue", type: "string | number | boolean | null", desc: "v-model (group)" },
      { name: "value", type: "string | number | boolean", required: true, desc: "Option value" },
      { name: "label", type: "string", default: '""', desc: "Label text" },
      { name: "name", type: "string", default: '""', desc: "Native name (group)" },
      { name: "size", type: SIZE_TYPE, default: '""', desc: SIZE },
      { name: "dense", type: "boolean", default: "false", desc: "Compact" },
      { name: "disabled", type: "boolean", default: "false", desc: "Disabled" },
    ],
    events: [{ name: "update:modelValue", payload: "string | number | boolean", desc: "v-model" }],
    slots: [{ name: "default", desc: "Label content" }],
  },
  LsCheckbox: {
    name: "LsCheckbox",
    tag: "ls-checkbox",
    page: "checkbox",
    summary: "Checkbox. Switch / round / button looks are extra classes on the host.",
    cssRoot: ".ls-checkbox",
    minimal: `<ls-checkbox v-model="on" label="Enable" />
<ls-checkbox v-model="on" class="switch cyan" label="Switch" />`,
    props: [
      { name: "modelValue", type: "boolean | unknown[]", default: "false", desc: "v-model (boolean or array)" },
      { name: "value", type: "string | number | boolean", default: "true", desc: "Value when used in array mode" },
      { name: "label", type: "string", default: '""', desc: "Label text" },
      { name: "name", type: "string", default: '""', desc: "Native name" },
      { name: "size", type: SIZE_TYPE, default: '""', desc: SIZE },
      { name: "dense", type: "boolean", default: "false", desc: "Compact" },
      { name: "disabled", type: "boolean", default: "false", desc: "Disabled" },
    ],
    events: [{ name: "update:modelValue", payload: "boolean | unknown[]", desc: "v-model" }],
    slots: [{ name: "default", desc: "Label content" }],
    patterns: ['Add class="switch" / "round" / "btn" / a color word on <ls-checkbox>.'],
  },
  LsTabs: {
    name: "LsTabs",
    tag: "ls-tabs",
    page: "tabs",
    summary: "Tab bar. v-model is the active LsTab value.",
    cssRoot: ".ls-tabs",
    minimal: `<ls-tabs v-model="tab">
  <ls-tab value="a" label="Overview" />
  <ls-tab value="b" label="Files" closable />
  <template #panels>
    <div class="panel" role="tabpanel">Panel for {{ tab }}</div>
  </template>
</ls-tabs>`,
    props: [
      { name: "modelValue", type: "string | number | null", desc: "Active tab value" },
      { name: "minTabWidth", type: "number | string", default: "7.5rem", desc: "Minimum tab width; numbers are pixels, strings are CSS lengths. Prevents tabs from shrinking into unreadable close buttons." },
      { name: "overflow", type: "boolean", default: "true", desc: "Move tabs that do not fit into the right-side menu. false keeps native horizontal scrolling." },
      { name: "overflowLabel", type: "string", default: "More tabs", desc: "Accessible overflow-menu label; bind to the application language" },
      { name: "closeLabel", type: "string", default: "Close tab", desc: "Accessible close-action label in the overflow menu" },
      { name: "barOnly", type: "boolean", default: "false", desc: "Bar only, no panels region" },
      { name: "color", type: COLOR_TYPE, default: '""', desc: "Accent class on the bar" },
    ],
    events: [
      { name: "update:modelValue", payload: "string | number", desc: "Active tab changed" },
      { name: "change", payload: "{ value, tab, index }", desc: "After switch" },
      {
        name: "close",
        payload: "{ value, tab, index, event }",
        desc: "Close clicked; event.preventDefault() keeps the tab",
      },
    ],
    slots: [
      { name: "default", desc: "LsTab items (also #tabs)" },
      { name: "tabs", desc: "Alias for tab items" },
      { name: "panels", desc: "Tab panels" },
    ],
    patterns: [
      "Tabs have a default minimum width of 7.5rem. Set min-tab-width to a pixel number or CSS length. Class markup uses data-min-tab-width or --ls-tabs-min-tab-width.",
      "When tabs do not fit, the right-side menu lists the overflow in original order, with selection and close actions. The active tab stays visible when there is room for at least one tab. A promoted active tab also remains in its original menu position, marked selected; reopening the menu reveals it. Menus are portaled outside clipping containers.",
      "Set overflow=false (data-tab-overflow=false for class markup) to keep native horizontal scrolling instead. Content and selection survive resize and overflow changes.",
      "Closing a menu entry emits the same cancelable close event with the original value, tab and index. When managing a Vue array, call event.preventDefault() in @close and remove the item from your array. No item DOM is moved into the menu.",
      "ResizeObserver tracks the bar, tab sizes and minimum-width probe; dynamic labels and tab additions/removals refresh automatically. refreshTabs(root) can also request a synchronous layout update.",
    ],
  },
  LsTab: {
    name: "LsTab",
    tag: "ls-tab",
    page: "tabs",
    summary: "One tab inside LsTabs.",
    cssRoot: ".ls-tabs .tab",
    minimal: `<ls-tab value="a" label="Overview" />`,
    props: [
      { name: "value", type: "string | number", required: true, desc: "Tab id (v-model of LsTabs)" },
      { name: "label", type: "string", default: '""', desc: "Tab text" },
      { name: "closable", type: "boolean", default: "false", desc: "Show close control" },
      { name: "disabled", type: "boolean", default: "false", desc: "Disabled tab" },
    ],
    events: [],
    slots: [
      { name: "default", desc: "Label override" },
      { name: "icon", desc: "Leading icon" },
    ],
  },
  LsDropdown: {
    name: "LsDropdown",
    tag: "ls-dropdown",
    page: "dropdown",
    summary: "Select-style dropdown. v-model + options, or slot .item rows.",
    cssRoot: ".ls-dropdown",
    minimal: `<ls-dropdown
  v-model="lang"
  :options="['JavaScript', 'TypeScript', 'Python']"
/>`,
    props: [
      { name: "modelValue", type: "string | number | null", desc: "Selected value (v-model)" },
      {
        name: "options",
          type: "Array<string | number | { value?: string | number, label?: string | number }> | null",
        default: "null",
        desc: "Data-driven items; omit when using the default slot",
      },
      { name: "placeholder", type: "string", default: '"Select"', desc: "Trigger text when empty" },
      { name: "editable", type: "boolean", default: "false", desc: "Use an input as the trigger: select an option or enter any text. Typed values are strings; selected values keep their original type." },
      { name: "arrow", type: '"chevron" | "triangle"', default: '"chevron"', desc: "Dropdown icon: chevron or filled triangle" },
      { name: "borderless", type: "boolean", default: "false", desc: "Transparent trigger without a border" },
      { name: "noArrow", type: "boolean", default: "false", desc: "Hide the dropdown icon; can combine with borderless" },
      { name: "split", type: "boolean", default: "false", desc: "Separate the selection text and arrow with a full-height divider" },
      { name: "disabled", type: "boolean", default: "false", desc: "Disabled" },
      { name: "size", type: SIZE_TYPE, default: '""', desc: SIZE },
      { name: "dense", type: "boolean", default: "false", desc: "Compact" },
      { name: "end", type: "boolean", default: "false", desc: "Align menu to the right" },
      { name: "menuClass", type: "string", default: '""', desc: "Extra classes on the menu" },
    ],
    events: [
      { name: "update:modelValue", payload: "string | number | null", desc: "Selection or editable text changed" },
      { name: "select", payload: "{ value, label, item }", desc: "Leaf item selected" },
    ],
    slots: [{ name: "default", desc: "Custom .item buttons instead of options" }],
    patterns: [
      'Custom menu: omit options and put <button type="button" class="item" data-value="…"> in the default slot.',
      'Editable: <ls-dropdown v-model="value" :options="options" editable />. ArrowDown/ArrowUp open the menu; Enter commits text and closes it; Escape closes it. Combine with split, borderless or no-arrow.',
    ],
  },
  LsDatePicker: {
    name: "LsDatePicker",
    tag: "ls-date-picker",
    page: "date-picker",
    summary: "Date and time picker with date, date-time, and time-only modes.",
    cssRoot: ".ls-date-picker",
    minimal: `<ls-date-picker v-model="date" mode="date" />
<ls-date-picker v-model="dateTime" mode="datetime" />
<ls-date-picker v-model="time" mode="time" />`,
    props: [
      { name: "modelValue", type: "string", default: '""', desc: "v-model; YYYY-MM-DD, YYYY-MM-DD HH:mm, or HH:mm by mode" },
      { name: "mode", type: '"date" | "datetime" | "time"', default: '"date"', desc: "Date only, date and time, or time only" },
      { name: "locale", type: "string", default: '"zh-CN"', desc: "Calendar locale and Chinese/English control labels; bind it to the application's active language" },
      { name: "size", type: SIZE_TYPE, default: '""', desc: SIZE },
      { name: "dense", type: "boolean", default: "false", desc: "Compact input" },
      { name: "disabled", type: "boolean", default: "false", desc: "Disabled" },
      { name: "readonly", type: "boolean", default: "false", desc: "Prevent typing; picker remains available" },
      { name: "placeholder", type: "string", default: '""', desc: "Override the mode-specific placeholder" },
      { name: "clearable", type: "boolean", default: "true", desc: "Show the Clear shortcut" },
    ],
    events: [
      { name: "update:modelValue", payload: "string", desc: "v-model value" },
      { name: "change", payload: "string", desc: "Committed or cleared value" },
      { name: "open", desc: "Picker panel opened" },
      { name: "close", desc: "Picker panel closed" },
    ],
    slots: [],
    patterns: [
      'Date mode emits YYYY-MM-DD; datetime mode emits YYYY-MM-DD HH:mm; time mode emits HH:mm. Values use local wall time and do not include a timezone.',
      "Selection is a draft until OK; Cancel and outside click discard the draft.",
      "The body-mounted popover flips above or below and aligns to the available viewport space. Opening and closing use a short opacity fade; --ls-date-picker-duration defaults to 160ms.",
    ],
  },
  LsDialog: {
    name: "LsDialog",
    tag: "ls-dialog",
    page: "dialog",
    summary: "Modal / modeless dialog. v-model is open. Action buttons close by default.",
    cssRoot: ".ls-dialog",
    minimal: `<ls-btn color="blue" @click="open = true">Open</ls-btn>
<ls-dialog v-model="open" title="New file">
  <ls-field label="File name">
    <ls-input v-model="name" />
  </ls-field>
  <template #actions>
    <ls-btn color="red">Cancel</ls-btn>
    <ls-btn color="blue">OK</ls-btn>
  </template>
</ls-dialog>`,
    props: [
      { name: "modelValue", type: "boolean", default: "false", desc: "Open state (v-model)" },
      { name: "title", type: "string", default: '""', desc: "Default head title" },
      { name: "persistent", type: "boolean", default: "false", desc: "Backdrop / Esc do not close" },
      { name: "modeless", type: "boolean", default: "false", desc: "No overlay; page stays clickable" },
      { name: "draggable", type: "boolean", default: "false", desc: "Drag from the title band" },
      { name: "kind", type: '"" | "warning" | "error"', default: '""', desc: "warning | error (title icon color)" },
    ],
    events: [
      { name: "update:modelValue", payload: "boolean", desc: "Open / close" },
      {
        name: "action",
        payload: "{ button, dialog, event, preventDefault }",
        desc: "Before close from #actions; payload.preventDefault() or payload.event.preventDefault() keeps open",
      },
      { name: "close", desc: "After the dialog becomes hidden" },
    ],
    slots: [
      { name: "default", desc: "Body" },
      { name: "head", desc: "Custom header (overrides title)" },
      { name: "actions", desc: "Footer buttons; clicks close unless prevented" },
    ],
    patterns: [
      "Validate on OK: @action receives { button, dialog, event, preventDefault }; call payload.preventDefault() to keep the dialog open.",
    ],
  },
  LsTooltip: {
    name: "LsTooltip",
    tag: "ls-tooltip",
    page: "tooltip",
    summary: "Tooltip inside a hoverable host. Prefers top and flips to stay in view.",
    cssRoot: ".ls-tooltip",
    minimal: `<ls-btn color="blue">
  Hover
  <ls-tooltip>Shown on hover</ls-tooltip>
</ls-btn>`,
    props: [
      { name: "text", type: "string", default: '""', desc: "Fallback text when the slot is empty" },
      { name: "placement", type: '"" | "top" | "bottom" | "left" | "right"', default: '""', desc: "Optional lock: top | bottom | left | right" },
    ],
    events: [],
    slots: [{ name: "default", desc: "Tooltip content" }],
  },
  LsIcon: {
    name: "LsIcon",
    tag: "ls-icon",
    page: "icon",
    summary: "Icon host. Lapstyle does not ship fonts; put SVG or glyphs in the slot.",
    cssRoot: ".ls-icon",
    minimal: `<ls-icon size="sm" name="close" />
<ls-icon><svg viewBox="0 0 24 24" width="24" height="24">…</svg></ls-icon>`,
    props: [
      { name: "name", type: "string", default: '""', desc: "Optional built-in glyph class (e.g. close)" },
      { name: "size", type: SIZE_TYPE, default: '""', desc: SIZE },
      { name: "filled", type: "boolean", default: "false", desc: "Filled variant when applicable" },
    ],
    events: [],
    slots: [{ name: "default", desc: "Custom SVG / font glyph" }],
    patterns: ["The kit does not bundle icon fonts. Import Material Symbols / your SVG yourself."],
  },
  LsMenu: {
    name: "LsMenu",
    tag: "ls-menu",
    page: "menu",
    summary: "Standalone menu. Compose LsMenuItem / LsMenuGroup; v-model is the selected item value.",
    cssRoot: ".ls-menu",
    minimal: `<ls-menu v-model="sel">
  <ls-menu-group label="DNS" open>
    <ls-menu-item label="Records" value="records" />
    <ls-menu-item label="Settings" value="settings" />
  </ls-menu-group>
  <ls-menu-item label="Email" value="mail" />
</ls-menu>`,
    props: [
      { name: "modelValue", type: "string | number | null", desc: "Selected value" },
      {
        name: "icons",
        type: "boolean",
        default: "false",
        desc: "Reserve icon column. Turned on automatically when any item has an icon",
      },
      { name: "fill", type: "boolean", default: "false", desc: "Filled items" },
      { name: "plain", type: "boolean", default: "false", desc: "No card chrome" },
      { name: "collapsed", type: "boolean", default: "false", desc: "Collapsed / rail" },
      { name: "card", type: "boolean", default: "true", desc: "Wrap with .ls-card" },
    ],
    events: [
      { name: "update:modelValue", payload: "string | number | null", desc: "Selection" },
      { name: "select", payload: "{ value, label, item }", desc: "Leaf selected" },
    ],
    slots: [{ name: "default", desc: "LsMenuItem / LsMenuGroup, or hand-written .item rows" }],
    patterns: [
      "Hand-written <button class=\"item\"> rows still work and can be mixed with LsMenuItem / LsMenuGroup.",
      "Highlight follows v-model: an item is active when its value (or label, if no value) equals the model.",
    ],
  },
  LsMenuItem: {
    name: "LsMenuItem",
    tag: "ls-menu-item",
    page: "menu",
    summary: "Leaf row inside LsMenu or LsMenuGroup.",
    cssRoot: ".ls-menu .item",
    minimal: `<ls-menu-item label="Records" value="records" :icon="ListIcon" />`,
    props: [
      { name: "label", type: "string", default: '""', desc: "Row text (or use the default slot)" },
      { name: "value", type: "string | number | null", default: "null", desc: "Selection value; falls back to label" },
      {
        name: "icon",
        type: "string | Component | null",
        default: "null",
        desc: "Icon component (e.g. a lucide icon) or an LsIcon name",
      },
      { name: "href", type: "string", default: '""', desc: "Render as a link" },
      { name: "disabled", type: "boolean", default: "false", desc: "Disable the row" },
    ],
    events: [],
    slots: [
      { name: "default", desc: "Label content" },
      { name: "icon", desc: "Custom icon (SVG or glyph); wrapped in LsIcon for you" },
    ],
  },
  LsMenuGroup: {
    name: "LsMenuGroup",
    tag: "ls-menu-group",
    page: "menu",
    summary: "Expandable row with nested items. Collapsed by default; caret and submenu are generated.",
    cssRoot: ".ls-menu .item",
    minimal: `<ls-menu-group label="Analytics" :icon="ChartIcon" open>
  <ls-menu-item label="Usage" />
</ls-menu-group>`,
    props: [
      { name: "open", type: "boolean", default: "false", desc: "Expanded (v-model:open)" },
      { name: "label", type: "string", default: '""', desc: "Row text" },
      {
        name: "icon",
        type: "string | Component | null",
        default: "null",
        desc: "Icon component or an LsIcon name",
      },
      { name: "disabled", type: "boolean", default: "false", desc: "Disable the row" },
    ],
    events: [{ name: "update:open", payload: "boolean", desc: "Expanded / collapsed" }],
    slots: [
      { name: "default", desc: "Nested LsMenuItem / LsMenuGroup" },
      { name: "label", desc: "Custom label content" },
      { name: "icon", desc: "Custom icon; wrapped in LsIcon for you" },
    ],
  },
  LsCard: {
    name: "LsCard",
    tag: "ls-card",
    page: "card",
    summary: "Surface container. note is a dashed callout.",
    cssRoot: ".ls-card",
    minimal: `<ls-card>Content</ls-card>
<ls-card note>Hint text</ls-card>`,
    props: [
      { name: "note", type: "boolean", default: "false", desc: "Dashed callout" },
      { name: "dense", type: "boolean", default: "false", desc: "Compact padding" },
      { name: "flat", type: "boolean", default: "false", desc: "No elevation" },
      { name: "tag", type: "string", default: '"div"', desc: "Root element" },
    ],
    events: [],
    slots: [{ name: "default", desc: "Card body" }],
  },
  LsTable: {
    name: "LsTable",
    tag: "ls-table",
    page: "table",
    summary: "Table shell. Put a native <table> inside. Columns size to content; the shell stays content-tall.",
    cssRoot: ".ls-table",
    minimal: `<ls-table dense hover>
  <table>
    <thead><tr><th>A</th><th>B</th></tr></thead>
    <tbody><tr><td>1</td><td>2</td></tr></tbody>
  </table>
</ls-table>`,
    props: [
      { name: "dense", type: "boolean", default: "false", desc: "Tighten cell padding" },
      { name: "hover", type: "boolean", default: "false", desc: "Highlight the body row under the pointer" },
      { name: "plain", type: "boolean", default: "false", desc: "No cell or shell lines" },
      { name: "noFrame", type: "boolean", default: "false", desc: "Drop the outer border; inner lines stay" },
      { name: "fixed", type: "boolean", default: "false", desc: "Equal-width columns (table-layout: fixed)" },
      { name: "square", type: "boolean", default: "false", desc: "Square corners (no border-radius)" },
      { name: "kv", type: "boolean", default: "false", desc: "Key-value table; first column is the key" },
    ],
    events: [],
    slots: [{ name: "default", desc: "Native <table> markup" }],
    patterns: [
      "Default table-layout is auto. Use fixed (class .fixed) when you want equal columns or have long unbreakable strings.",
      "The shell stays content-tall and does not stretch with flex. For a scroll pane, set max-height on the shell (overflow is already auto).",
    ],
  },
  LsSlider: {
    name: "LsSlider",
    tag: "ls-slider",
    page: "slider",
    summary: "Range control. Track UI is built by enhance inside the component.",
    cssRoot: ".ls-slider",
    minimal: `<ls-slider v-model="n" :min="0" :max="100" label />`,
    props: [
      { name: "modelValue", type: "number", default: "0", desc: "Current value (v-model)" },
      { name: "min", type: "number | string", default: "0", desc: "Minimum" },
      { name: "max", type: "number | string", default: "100", desc: "Maximum" },
      { name: "step", type: "number | string", default: "1", desc: "Step" },
      { name: "color", type: COLOR_TYPE, default: '""', desc: COLOR },
      { name: "size", type: SIZE_TYPE, default: '""', desc: SIZE },
      { name: "dense", type: "boolean", default: "false", desc: "Compact" },
      { name: "label", type: "boolean", default: "false", desc: "Show value label" },
      { name: "input", type: "boolean", default: "false", desc: "Numeric input beside the track" },
      { name: "vertical", type: "boolean", default: "false", desc: "Vertical orientation" },
      { name: "reverse", type: "boolean", default: "false", desc: "Reverse direction" },
      { name: "disabled", type: "boolean", default: "false", desc: "Disabled" },
      { name: "ariaLabel", type: "string", default: '""', desc: "Accessibility label" },
    ],
    events: [
      { name: "update:modelValue", payload: "number", desc: "While dragging / stepping" },
      { name: "input", payload: "number", desc: "Same as continuous update" },
      { name: "change", payload: "number", desc: "Committed value" },
    ],
    slots: [],
  },
  LsProgress: {
    name: "LsProgress",
    tag: "ls-progress",
    page: "progress",
    summary: "Linear progress. v-model sets aria-valuenow / --ls-progress.",
    cssRoot: ".ls-progress",
    minimal: `<ls-progress v-model="pct" color="cyan" />
<ls-progress indeterminate />`,
    props: [
      { name: "modelValue", type: "number | null", desc: "0–100 (or null for CSS-only)" },
      { name: "buffer", type: "number | string | null", desc: "Buffer percent" },
      { name: "indeterminate", type: "boolean", default: "false", desc: "Indeterminate animation" },
      { name: "color", type: COLOR_TYPE, default: '""', desc: COLOR },
    ],
    events: [{ name: "update:modelValue", payload: "number | null", desc: "When the value is written" }],
    slots: [],
  },
  LsExpand: {
    name: "LsExpand",
    tag: "ls-expand",
    page: "expand",
    summary: "Corner / edge / float expand panel, or an inline disclosure in normal document flow. v-model is expanded state.",
    cssRoot: ".ls-expand",
    minimal: `<ls-expand v-model="open" collapse="tr" :open-width="240" :open-height="180" title="Panel">
  Notes, a form, or a list.
</ls-expand>`,
    props: [
      { name: "modelValue", type: "boolean", default: "false", desc: "Expanded (v-model)" },
      { name: "inline", type: "boolean", default: "false", desc: "Full-width header and content-height body in normal flow; ignores docking and fixed size options" },
      {
        name: "collapse",
        type: '"" | "tl" | "tr" | "bl" | "br" | "t" | "r" | "b" | "l" | "float"',
        default: '""',
        desc: "Where the collapsed button docks. Empty: derived from expand, else tr",
      },
      {
        name: "expand",
        type: '"" | "tl" | "tr" | "bl" | "br" | "t" | "r" | "b" | "l" | "float"',
        default: '""',
        desc: "Open shape. Corner collapse: same corner or an adjacent edge. Edge collapse: same edge. Empty: same as collapse",
      },
      {
        name: "floatAnchor",
        type: '"" | "tl" | "tr" | "bl" | "br"',
        default: '""',
        desc: "Float only: pinned corner (default br)",
      },
      {
        name: "openWidth",
        type: "number | string | null",
        default: "null",
        desc: "Open width in px (default 216). Ignored for expand t / b (full width)",
      },
      {
        name: "openHeight",
        type: "number | string | null",
        default: "null",
        desc: "Open height in px (default 208). Ignored for expand l / r (full height)",
      },
      { name: "title", type: "string", default: '""', desc: "Head title (also the head aria-label)" },
    ],
    events: [
      { name: "update:modelValue", payload: "boolean", desc: "Open state" },
      { name: "change", payload: "boolean", desc: "After toggle" },
    ],
    slots: [
      { name: "icon", desc: "Collapsed-button icon (default: square)" },
      { name: "head", desc: "Replace the whole head (title + icon)" },
      { name: "default", desc: "Panel body (already wrapped in .body)" },
    ],
    patterns: [
      "Invalid combinations never render: unknown values are dropped, a mismatched expand falls back to collapse, float forces both to float. Each correction logs one console.warn.",
      "Sizes are clamped between the collapsed size and the host box. The host needs position: relative and a size.",
      "Do not wrap the default slot in <div class=\"body\">; the component already does.",
    ],
  },
  LsSplitter: {
    name: "LsSplitter",
    tag: "ls-splitter",
    page: "splitter",
    summary: "Two-pane splitter. Put two .pane children in the default slot.",
    cssRoot: ".ls-splitter",
    minimal: `<ls-splitter v-model="size" :min="120" :max="420">
  <div class="pane">Left</div>
  <div class="pane">Right</div>
</ls-splitter>`,
    props: [
      { name: "modelValue", type: "number | null", desc: "Target pane size in px (default: end/right pane)" },
      { name: "vertical", type: "boolean", default: "false", desc: "Stack panes vertically" },
      { name: "min", type: "number | string", desc: "Min size in px (data-min; default 80)" },
      { name: "max", type: "number | string", desc: "Max size in px (data-max)" },
    ],
    events: [
      { name: "update:modelValue", payload: "number", desc: "While resizing" },
      { name: "resize", payload: "number", desc: "Size changed" },
    ],
    slots: [{ name: "default", desc: "Two .pane children" }],
  },
  LsColorPicker: {
    name: "LsColorPicker",
    tag: "ls-color-picker",
    page: "color-picker",
    summary: "SV + hue + HEX. v-model is the hex string.",
    cssRoot: ".ls-color-picker",
    minimal: `<ls-color-picker v-model="hex" />`,
    props: [
      { name: "modelValue", type: "string", default: '"#248df4"', desc: "HEX color (v-model)" },
    ],
    events: [
      { name: "update:modelValue", payload: "string", desc: "While dragging" },
      { name: "input", payload: "string", desc: "Same as continuous update" },
      { name: "change", payload: "string", desc: "Committed color" },
    ],
    slots: [{ name: "default", desc: "Optional; overrides the built-in SV panel, hue bar and HEX field markup" }],
  },
};

/** Demo-page extras (summary / combined minimal). */
export const pages = {
  button: { id: "button", title: "Button", components: ["LsBtn"] },
  btngroup: {
    id: "btngroup",
    title: "Button group",
    components: ["LsBtnGroup", "LsBtnDropdown"],
    summary: "Join buttons (LsBtnGroup) or a menu button (LsBtnDropdown simple / split).",
    minimal: `${vueComponents.LsBtnGroup.minimal}
${vueComponents.LsBtnDropdown.minimal}`,
  },
  input: {
    id: "input",
    title: "Input",
    components: ["LsInput", "LsField"],
    summary: "Text field with v-model. Wrap with LsField for a label.",
    minimal: vueComponents.LsField.minimal,
  },
  radio: { id: "radio", title: "Radio", components: ["LsRadio"] },
  checkbox: { id: "checkbox", title: "Checkbox", components: ["LsCheckbox"] },
  tabs: {
    id: "tabs",
    title: "Tabs",
    components: ["LsTabs", "LsTab"],
    summary: "Tab bar with optional closable tabs. v-model is the active LsTab value.",
    minimal: vueComponents.LsTabs.minimal,
  },
  dropdown: { id: "dropdown", title: "Dropdown", components: ["LsDropdown"] },
  "date-picker": { id: "date-picker", title: "Date picker", components: ["LsDatePicker"] },
  dialog: { id: "dialog", title: "Dialog", components: ["LsDialog"] },
  tooltip: { id: "tooltip", title: "Tooltip", components: ["LsTooltip"] },
  notify: { id: "notify", title: "Notification", components: ["LsNotify"] },
  icon: { id: "icon", title: "Icon", components: ["LsIcon"] },
  menu: {
    id: "menu",
    title: "Menu",
    components: ["LsMenu", "LsMenuGroup", "LsMenuItem"],
    minimal: vueComponents.LsMenu.minimal,
  },
  card: { id: "card", title: "Card", components: ["LsCard"] },
  table: { id: "table", title: "Table", components: ["LsTable"] },
  scrollbar: { id: "scrollbar", title: "Scrollbar", components: ["LsScroll"] },
  slider: { id: "slider", title: "Slider", components: ["LsSlider"] },
  progress: { id: "progress", title: "Progress", components: ["LsProgress"] },
  expand: { id: "expand", title: "Expand", components: ["LsExpand"] },
  splitter: { id: "splitter", title: "Splitter", components: ["LsSplitter"] },
  "color-picker": { id: "color-picker", title: "Color picker", components: ["LsColorPicker"] },
};

export const COMPONENT_ORDER = [
  "LsScroll",
  "LsNotify",
  "LsBtn",
  "LsBtnGroup",
  "LsBtnDropdown",
  "LsInput",
  "LsField",
  "LsRadio",
  "LsCheckbox",
  "LsTabs",
  "LsTab",
  "LsDropdown",
  "LsDatePicker",
  "LsDialog",
  "LsTooltip",
  "LsIcon",
  "LsMenu",
  "LsMenuGroup",
  "LsMenuItem",
  "LsCard",
  "LsTable",
  "LsSlider",
  "LsProgress",
  "LsExpand",
  "LsSplitter",
  "LsColorPicker",
];

function prefixRows(comp, rows, key) {
  if (!rows.length) return [];
  return rows.map((row) => ({ ...row, [key]: `${comp.name}: ${row[key]}` }));
}

/**
 * Page-level API used by the human demo tables (may merge several Ls* components).
 * @param {string} id
 */
export function apiFor(id) {
  const page = pages[id];
  if (!page?.components?.length) return undefined;
  const comps = page.components.map((name) => vueComponents[name]).filter(Boolean);
  if (!comps.length) return undefined;
  const many = comps.length > 1;
  const first = comps[0];
  return {
    tag: comps.map((c) => c.tag).join(" / "),
    component: comps.map((c) => c.name).join(", "),
    summary: page.summary || first.summary,
    minimal: page.minimal || first.minimal,
    props: many ? comps.flatMap((c) => prefixRows(c, c.props, "name")) : first.props,
    events: many ? comps.flatMap((c) => prefixRows(c, c.events, "name")) : first.events,
    slots: many ? comps.flatMap((c) => prefixRows(c, c.slots, "name")) : first.slots,
    cssRoot: [...new Set(comps.map((c) => c.cssRoot))].join(" / "),
    patterns: comps.flatMap((c) => c.patterns || []),
  };
}

/** @deprecated use apiFor — kept for callers that imported componentApis */
export const componentApis = new Proxy(
  {},
  {
    get(_, id) {
      if (typeof id !== "string") return undefined;
      return apiFor(id);
    },
    has(_, id) {
      return typeof id === "string" && Boolean(pages[id]?.components?.length);
    },
    ownKeys() {
      return Object.keys(pages);
    },
    getOwnPropertyDescriptor(_, id) {
      if (typeof id !== "string" || !pages[id]) return undefined;
      return { enumerable: true, configurable: true, value: apiFor(id) };
    },
  },
);
