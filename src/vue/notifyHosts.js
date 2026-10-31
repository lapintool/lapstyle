import { shallowReactive } from "vue";

// Share one chronological stack per document/position.
const documents = new WeakMap();
let sequence = 0;

function trackOverflow(element) {
  const win = element.ownerDocument.defaultView;
  if (!win) return () => {};
  const tracked = new Set();
  let frame;
  const schedule = () => {
    if (frame === undefined) frame = win.requestAnimationFrame(refresh);
  };
  const resize = typeof win.ResizeObserver === "function"
    ? new win.ResizeObserver(schedule) : null;
  function refresh() {
    frame = undefined;
    const notices = [...element.children].filter((child) => child.classList.contains("ls-notify"));
    for (const child of tracked) {
      if (!notices.includes(child)) { resize?.unobserve(child); tracked.delete(child); }
    }
    for (const child of notices) {
      if (!tracked.has(child)) { resize?.observe(child); tracked.add(child); }
    }
    const style = win.getComputedStyle(element);
    const gap = Number.parseFloat(style.rowGap) || 0;
    const limit = Number.parseFloat(style.maxHeight);
    // offsetHeight ignores slide transforms, so motion cannot create a scrollbar.
    const height = notices.reduce((sum, child) => sum + child.offsetHeight, 0)
      + gap * Math.max(0, notices.length - 1);
    element.classList.toggle("is-overflowing", Number.isFinite(limit) && height > limit + 1);
  }
  const mutations = new win.MutationObserver(schedule);
  mutations.observe(element, { childList: true });
  resize?.observe(element);
  win.addEventListener("resize", schedule);
  schedule();
  return () => {
    if (frame !== undefined) win.cancelAnimationFrame(frame);
    mutations.disconnect();
    resize?.disconnect();
    win.removeEventListener("resize", schedule);
  };
}

export function acquireNotifyHost(doc, position) {
  let hosts = documents.get(doc);
  if (!hosts) documents.set(doc, hosts = new Map());
  let entry = hosts.get(position);
  if (!entry) {
    const element = doc.createElement("div");
    element.className = "ls-notify-container";
    element.dataset.position = position;
    doc.body.appendChild(element);
    hosts.set(position, entry = { element, users: 0, notifications: shallowReactive([]), stopOverflow: trackOverflow(element) });
  }
  entry.users++;
  return {
    element: entry.element,
    notifications: entry.notifications,
    release() {
      if (--entry.users === 0) {
        entry.stopOverflow();
        entry.element.remove();
        hosts.delete(position);
        if (!hosts.size) documents.delete(doc);
      }
    },
  };
}

export function registerNotify(lease, options) {
  const record = shallowReactive({ ...options, order: options.order ?? ++sequence, count: 1 });
  lease.notifications.push(record);
  const leader = notifyMembers(lease, record)[0];
  if (leader !== record) leader.restart();
  return record;
}

export function notifyMembers(lease, record) {
  if (!lease || !record) return [];
  return lease.notifications.filter((item) => item.key === record.key).sort((a, b) => a.order - b.order);
}

export function unregisterNotify(lease, record) {
  if (!lease || !record) return;
  const index = lease.notifications.indexOf(record);
  if (index !== -1) lease.notifications.splice(index, 1);
}
