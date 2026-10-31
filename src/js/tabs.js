import { trackListener } from "./util.js";
import { createTabsOverflow } from "./tabs-overflow.js";

const tabsState = new WeakMap();

function tabList(root) {
  return [...root.querySelectorAll(":scope > .bar > .tab")];
}

function panelList(root) {
  return [...root.querySelectorAll(":scope > .panel")];
}

function isTabDisabled(tab) {
  return tab.hasAttribute("disabled") || tab.getAttribute("aria-disabled") === "true";
}

function syncTabsScrolled(root) {
  const panels = panelList(root);
  let scrolled = false;
  for (const panel of panels) {
    if (panel.hidden) continue;
    if (panel.scrollTop > 0) {
      scrolled = true;
      break;
    }
  }
  root.classList.toggle("is-scrolled", scrolled);
}

function setActiveTab(root, tab, opts = {}) {
  if (isTabDisabled(tab)) return;
  const tabs = tabList(root);
  const index = tabs.indexOf(tab);
  if (index < 0) return;

  tabs.forEach((el) => {
    const on = el === tab;
    el.classList.toggle("is-active", on);
    el.setAttribute("aria-selected", on ? "true" : "false");
    if (el.hasAttribute("tabindex")) el.setAttribute("tabindex", on ? "0" : "-1");
  });

  const panels = panelList(root);
  if (panels.length > 1) {
    panels.forEach((panel, i) => {
      const show = i === index;
      panel.hidden = !show;
      if (show) panel.removeAttribute("hidden");
      else panel.setAttribute("hidden", "");
    });
  }

  syncTabsScrolled(root);
  refreshTabs(root);

  if (!opts.silent) {
    root.dispatchEvent(
      new CustomEvent("ls-tabs:change", {
        bubbles: true,
        detail: { tab, index, tabs: root },
      }),
    );
  }
}

function closeTab(root, tab) {
  if (isTabDisabled(tab)) return;
  const tabs = tabList(root);
  const index = tabs.indexOf(tab);
  if (index < 0) return;

  const allowed = root.dispatchEvent(
    new CustomEvent("ls-tabs:close", {
      bubbles: true,
      cancelable: true,
      detail: { tab, index, tabs: root },
    }),
  );
  if (!allowed) return;

  const wasActive = tab.classList.contains("is-active");
  const panels = panelList(root);
  const panel = panels.length > 1 ? panels[index] : null;

  tab.remove();
  if (panel) panel.remove();

  const nextTabs = tabList(root);
  if (!nextTabs.length) {
    syncTabsScrolled(root);
    refreshTabs(root);
    return;
  }
  if (wasActive) {
    const enabled = nextTabs.filter((item) => !isTabDisabled(item));
    const next = enabled.find((item) => nextTabs.indexOf(item) >= index) || enabled.at(-1);
    if (next) setActiveTab(root, next);
  } else {
    syncTabsScrolled(root);
    refreshTabs(root);
  }
}

export function initTabs(root) {
  if (tabsState.has(root)) return;
  const bar = root.querySelector(":scope > .bar");
  if (!bar) return;

  const cleanups = [];
  const sync = () => syncTabsScrolled(root);

  const overflow = createTabsOverflow(root, { select: (tab) => setActiveTab(root, tab), close: (tab) => closeTab(root, tab) });
  let frame = 0, disposed = false;
  const win = root.ownerDocument.defaultView;
  const trackedPanels = new Set();
  const trackedTabs = new Set();
  function refresh() {
    if (disposed) return;
    if (frame) win.cancelAnimationFrame(frame);
    frame = 0;
    const panels = panelList(root), tabs = tabList(root);
    for (const panel of trackedPanels) if (!panels.includes(panel)) { panel.removeEventListener("scroll", sync); ro?.unobserve(panel); trackedPanels.delete(panel); }
    for (const panel of panels) if (!trackedPanels.has(panel)) { panel.addEventListener("scroll", sync, { passive: true }); ro?.observe(panel); trackedPanels.add(panel); }
    for (const tab of trackedTabs) if (!tabs.includes(tab)) { ro?.unobserve(tab); trackedTabs.delete(tab); }
    for (const tab of tabs) if (!trackedTabs.has(tab)) { ro?.observe(tab); trackedTabs.add(tab); }
    overflow.refresh();
    sync();
  }
  const schedule = () => { if (!disposed && !frame) frame = win.requestAnimationFrame(refresh); };
  const mo = new MutationObserver((records) => {
    if (records.some((record) => record.target === root || record.target === bar || bar.contains(record.target) || panelList(root).includes(record.target))) schedule();
  });
  mo.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["class", "hidden", "disabled", "aria-disabled", "data-tab", "data-ls-value-type", "data-min-tab-width", "data-tab-overflow", "data-overflow-label", "data-close-label"] });
  const ro = typeof ResizeObserver === "function" ? new ResizeObserver(schedule) : null;
  ro?.observe(bar);
  const probe = bar.querySelector(".ls-tabs__width-probe");
  if (probe) ro?.observe(probe);

  const onClick = (event) => {
    const t = event.target;
    if (!(t instanceof Element)) return;
    const closeBtn = t.closest(".tab .close");
    if (closeBtn) {
      const tab = closeBtn.closest(".tab");
      if (tab && tabList(root).includes(tab)) {
        event.preventDefault();
        event.stopPropagation();
        closeTab(root, tab);
      }
      return;
    }
    const tab = t.closest(".tab");
    if (!tab || !tabList(root).includes(tab)) return;
    event.preventDefault();
    setActiveTab(root, tab);
  };

  trackListener(cleanups, root, "click", onClick);
  trackListener(cleanups, bar, "keydown", (event) => {
    const tab = event.target.closest?.(".tab");
    const tabs = tabList(root).filter((item) => !isTabDisabled(item));
    if (!tabs.includes(tab) || event.target.closest(".close")) return;
    let index = tabs.indexOf(tab);
    const rtl = getComputedStyle(bar).direction === "rtl";
    if (event.key === "ArrowRight") index = (index + (rtl ? -1 : 1) + tabs.length) % tabs.length;
    else if (event.key === "ArrowLeft") index = (index + (rtl ? 1 : -1) + tabs.length) % tabs.length;
    else if (event.key === "Home") index = 0;
    else if (event.key === "End") index = tabs.length - 1;
    else if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setActiveTab(root, tab); return; }
    else if (event.key === "Delete" && tab.querySelector(":scope > .close")) { event.preventDefault(); closeTab(root, tab); return; }
    else return;
    event.preventDefault();
    setActiveTab(root, tabs[index]);
    tabs[index].focus({ preventScroll: true });
  });

  // Ensure one active tab / panel visibility
  const tabs = tabList(root);
  const active = tabs.find((el) => el.classList.contains("is-active") && !isTabDisabled(el)) || tabs.find((el) => !isTabDisabled(el));
  if (active) setActiveTab(root, active, { silent: true });
  else sync();

  tabsState.set(root, {
    refresh,
    destroy() {
      disposed = true;
      cleanups.forEach((remove) => remove());
      mo.disconnect();
      if (ro) ro.disconnect();
      if (frame) win.cancelAnimationFrame(frame);
      trackedPanels.forEach((panel) => panel.removeEventListener("scroll", sync));
      overflow.destroy();
      root.classList.remove("is-scrolled");
      tabsState.delete(root);
    },
  });
  refresh();
}

export function refreshTabs(root) { tabsState.get(root)?.refresh(); }

export function destroyTabs(root) {
  tabsState.get(root)?.destroy();
}
