import { registerWindowGeom, trackListener } from "./util.js";

let nextMenuId = 0;
const disabled = (tab) => tab.hasAttribute("disabled") || tab.getAttribute("aria-disabled") === "true";
const px = (value) => Number.parseFloat(value) || 0;

// Keep authored tabs in the bar. Menu entries only refer to them, preserving
// original indices, Vue ownership, typed values and cancelable close events.
export function createTabsOverflow(root, { select, close }) {
  const bar = root.querySelector(":scope > .bar");
  if (!bar) return { refresh() {}, destroy() {} };
  const doc = root.ownerDocument, win = doc.defaultView;
  const tabs = () => [...bar.querySelectorAll(":scope > .tab")];
  const control = doc.createElement("div"), trigger = doc.createElement("button");
  control.className = "ls-tabs__overflow";
  trigger.type = "button";
  trigger.className = "ls-btn flat sm icon";
  trigger.setAttribute("aria-haspopup", "menu");
  trigger.setAttribute("aria-expanded", "false");
  const arrow = doc.createElement("i");
  arrow.className = "ls-tabs__overflow-arrow";
  arrow.setAttribute("aria-hidden", "true");
  trigger.append(arrow);
  control.append(trigger);
  control.hidden = true;
  root.append(control);
  const probe = doc.createElement("i");
  probe.className = "ls-tabs__width-probe";
  probe.setAttribute("aria-hidden", "true");
  bar.append(probe);

  const menu = doc.createElement("div");
  menu.className = "ls-tabs__overflow-menu ls-card ls-menu ls-scroll";
  menu.setAttribute("role", "menu");
  do { menu.id = `ls-tabs-menu-${++nextMenuId}`; } while (doc.getElementById(menu.id));
  trigger.setAttribute("aria-controls", menu.id);
  menu.hidden = true;
  const rows = new Map();
  const originalWidth = bar.style.getPropertyValue("--ls-tabs-min-tab-width");
  const originalSpace = bar.style.getPropertyValue("--ls-tabs-overflow-space");
  let hiddenTabs = [], menuTabs = [], open = false, disposed = false, unbindGeometry = null;
  let openCleanups = [];

  function positionMenu() {
    if (!open) return;
    const anchor = trigger.getBoundingClientRect();
    if (!root.isConnected || !root.getClientRects().length || anchor.width <= 0) { closeMenu(); return; }
    const width = doc.documentElement.clientWidth || win.innerWidth;
    const height = doc.documentElement.clientHeight || win.innerHeight;
    if (anchor.bottom < 0 || anchor.top > height || anchor.right < 0 || anchor.left > width) { closeMenu(); return; }
    const below = Math.max(0, height - anchor.bottom - 8), above = Math.max(0, anchor.top - 8);
    const goUp = below < Math.min(menu.scrollHeight, 240) && above > below;
    menu.style.maxHeight = `${Math.max(0, goUp ? above - 4 : below - 4)}px`;
    menu.style.maxWidth = `${Math.max(0, width - 16)}px`;
    const bounds = menu.getBoundingClientRect();
    menu.style.left = `${Math.max(8, Math.min(width - bounds.width - 8, anchor.right - bounds.width))}px`;
    menu.style.top = `${goUp ? Math.max(8, anchor.top - bounds.height - 4) : anchor.bottom + 4}px`;
  }

  function closeMenu(focus = false) {
    open = false;
    menu.hidden = true;
    menu.remove();
    trigger.setAttribute("aria-expanded", "false");
    unbindGeometry?.();
    unbindGeometry = null;
    openCleanups.forEach((remove) => remove());
    openCleanups = [];
    if (focus && !control.hidden) trigger.focus({ preventScroll: true });
  }

  function renderMenu() {
    const focused = [...rows].find(([, row]) => row.container.contains(doc.activeElement));
    const focusedIndex = focused ? [...menu.children].indexOf(focused[1].container) : -1;
    const closeLabel = root.getAttribute("data-close-label") || "Close tab";
    let cursor = menu.firstChild;
    for (const tab of menuTabs) {
      let row = rows.get(tab);
      if (!row) {
        const container = doc.createElement("div"), item = doc.createElement("button"), label = doc.createElement("span"), closeButton = doc.createElement("button");
        container.className = "ls-tabs__overflow-row";
        container.setAttribute("role", "none");
        item.className = "item";
        item.type = "button";
        item.setAttribute("role", "menuitemradio");
        label.className = "label";
        item.append(label);
        closeButton.type = "button";
        closeButton.setAttribute("role", "menuitem");
        closeButton.className = "ls-btn flat sm icon ls-tabs__overflow-close";
        const icon = doc.createElement("span");
        icon.className = "ls-icon sm close";
        icon.setAttribute("aria-hidden", "true");
        closeButton.append(icon);
        container.append(item, closeButton);
        item.addEventListener("click", () => {
          if (disabled(tab) || !tabs().includes(tab)) return;
          closeMenu();
          select(tab);
          if (tab.hasAttribute("data-ls-tab-overflow")) trigger.focus({ preventScroll: true });
          else tab.focus({ preventScroll: true });
        });
        closeButton.addEventListener("click", () => { if (!disabled(tab) && tabs().includes(tab)) close(tab); });
        row = { container, item, label, closeButton };
        rows.set(tab, row);
      }
      const label = tab.querySelector(":scope > .label")?.textContent?.trim() || tab.getAttribute("data-tab") || "";
      row.label.textContent = label;
      row.item.title = label;
      row.item.disabled = disabled(tab);
      row.item.classList.toggle("is-active", tab.classList.contains("is-active"));
      row.item.setAttribute("aria-checked", tab.classList.contains("is-active") ? "true" : "false");
      row.closeButton.hidden = !tab.querySelector(":scope > .close");
      row.closeButton.disabled = disabled(tab);
      row.closeButton.setAttribute("aria-label", `${closeLabel}: ${label}`);
      if (row.container !== cursor) menu.insertBefore(row.container, cursor);
      cursor = row.container.nextSibling;
    }
    for (const [tab, row] of rows) {
      if (!menuTabs.includes(tab)) { row.container.remove(); rows.delete(tab); }
    }
    if (focused && !menu.contains(doc.activeElement)) {
      const index = Math.min(menuTabs.length - 1, Math.max(0, focusedIndex));
      rows.get(menuTabs[index])?.item.focus({ preventScroll: true });
    }
    menu.setAttribute("aria-label", root.getAttribute("data-overflow-label") || "More tabs");
    if (menu.isConnected) positionMenu();
  }

  function openMenu(edge = "selected") {
    refresh();
    if (!hiddenTabs.length) return;
    open = true;
    renderMenu();
    menu.hidden = false;
    // A portal avoids clipping inside scrollable panels and draggable dialogs.
    (root.closest("dialog[open]") || doc.body).append(menu);
    trigger.setAttribute("aria-expanded", "true");
    positionMenu();
    if (!open) return;
    const enabled = [...menu.querySelectorAll('[role="menuitemradio"]:not(:disabled)')];
    const target = edge === "last" ? enabled.at(-1) : edge === "selected" ? enabled.find((item) => item.getAttribute("aria-checked") === "true") || enabled[0] : enabled[0];
    target?.focus({ preventScroll: true });
    if (edge === "selected") target?.scrollIntoView({ block: "nearest" });
    trackListener(openCleanups, doc, "pointerdown", (event) => {
      if (!control.contains(event.target) && !menu.contains(event.target)) closeMenu();
    }, true);
    trackListener(openCleanups, doc, "keydown", (event) => {
      if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); closeMenu(true); }
    }, true);
    unbindGeometry = registerWindowGeom(positionMenu);
  }

  function refresh() {
    if (disposed) return;
    const all = tabs();
    if (!open) for (const [tab, row] of rows) if (!all.includes(tab)) { row.container.remove(); rows.delete(tab); }
    const raw = root.getAttribute("data-min-tab-width");
    const width = raw && /^\d+(?:\.\d+)?$/.test(raw) ? `${raw}px` : raw;
    if (width && (!win.CSS?.supports || win.CSS.supports("min-width", width)) && !width.trim().startsWith("-") && Number.parseFloat(width) !== 0 && !["auto", "min-content", "max-content", "none"].includes(width.trim())) bar.style.setProperty("--ls-tabs-min-tab-width", width);
    else if (originalWidth) bar.style.setProperty("--ls-tabs-min-tab-width", originalWidth);
    else bar.style.removeProperty("--ls-tabs-min-tab-width");
    for (const tab of all) tab.removeAttribute("data-ls-tab-overflow");
    bar.style.setProperty("--ls-tabs-overflow-space", "0px");
    if (!bar.clientWidth) { closeMenu(); control.hidden = true; return; }
    const style = win.getComputedStyle(bar);
    const available = bar.clientWidth - px(style.paddingLeft) - px(style.paddingRight);
    const widths = all.map((tab) => tab.getBoundingClientRect().width);
    const required = widths.reduce((sum, width) => sum + width, 0) + Math.max(0, all.length - 1) * px(style.columnGap);
    hiddenTabs = [];
    menuTabs = [];
    if (root.getAttribute("data-tab-overflow") !== "false" && required > available + 0.5) {
      control.hidden = false;
      control.style.height = `${bar.clientHeight}px`;
      const reserved = control.getBoundingClientRect().width;
      const min = Math.max(1, probe.getBoundingClientRect().width);
      const gap = px(style.columnGap);
      const count = Math.max(0, Math.min(all.length, Math.floor((available - reserved + gap) / (min + gap))));
      const visible = new Set(all.slice(0, count));
      const active = all.find((tab) => tab.classList.contains("is-active"));
      const promoted = count && active && !visible.has(active) ? active : null;
      if (promoted) { visible.delete(all[count - 1]); visible.add(promoted); }
      hiddenTabs = all.filter((tab) => !visible.has(tab));
      // Promotion only changes the bar. Keep that entry in its original menu
      // position so reopening the menu shows the selected tab in context.
      menuTabs = all.filter((tab) => !visible.has(tab) || tab === promoted);
      for (const tab of hiddenTabs) tab.setAttribute("data-ls-tab-overflow", "");
      bar.style.setProperty("--ls-tabs-overflow-space", `${reserved}px`);
      bar.scrollLeft = 0;
      const focused = hiddenTabs.find((tab) => tab.contains(doc.activeElement));
      if (focused) trigger.focus({ preventScroll: true });
    }
    control.hidden = !hiddenTabs.length;
    const label = root.getAttribute("data-overflow-label") || "More tabs";
    trigger.setAttribute("aria-label", `${label} (${menuTabs.length})`);
    trigger.title = `${label} (${menuTabs.length})`;
    if (!hiddenTabs.length) closeMenu();
    else if (open) renderMenu();
  }

  const cleanups = [];
  trackListener(cleanups, trigger, "click", () => open ? closeMenu(true) : openMenu());
  trackListener(cleanups, trigger, "keydown", (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); if (!open) openMenu(event.key === "ArrowUp" ? "last" : "first"); }
  });
  trackListener(cleanups, menu, "keydown", (event) => {
    const items = [...menu.querySelectorAll('[role="menuitemradio"]:not(:disabled)')];
    const row = [...rows.values()].find((row) => row.container.contains(doc.activeElement));
    let index = items.indexOf(row?.item);
    if (event.key === "ArrowRight" && row && !row.closeButton.hidden && !row.closeButton.disabled) { event.preventDefault(); row.closeButton.focus(); return; }
    if (event.key === "ArrowLeft" && row) { event.preventDefault(); row.item.focus(); return; }
    if (event.key === "ArrowDown") index = (index + 1) % items.length;
    else if (event.key === "ArrowUp") index = (index - 1 + items.length) % items.length;
    else if (event.key === "Home") index = 0;
    else if (event.key === "End") index = items.length - 1;
    else if (event.key === "Tab") { closeMenu(true); return; }
    else return;
    event.preventDefault();
    items[index]?.focus();
  });
  return { refresh, destroy() {
    disposed = true;
    closeMenu();
    cleanups.forEach((remove) => remove());
    allTabsRestore();
    control.remove();
    probe.remove();
    rows.clear();
  } };

  function allTabsRestore() {
    tabs().forEach((tab) => tab.removeAttribute("data-ls-tab-overflow"));
    for (const [name, value] of [["--ls-tabs-min-tab-width", originalWidth], ["--ls-tabs-overflow-space", originalSpace]]) {
      if (value) bar.style.setProperty(name, value); else bar.style.removeProperty(name);
    }
  }
}
