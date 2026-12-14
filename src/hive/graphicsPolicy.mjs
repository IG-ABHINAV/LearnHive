/**
 * Browser capability hints, not device identification. Never send them over
 * the network or block first paint on a benchmark or a WebGL context probe.
 */
const slowConnections = new Set(["slow-2g", "2g", "3g"]);
const known = n => Number.isFinite(n) && n > 0;

export function initialGraphics({
  memory, cores, coarse = false, saveData = false, effectiveType = "",
} = {}) {
  if (saveData || slowConnections.has(effectiveType)) return "lite";
  if (known(memory) && memory <= 2) return "lite";
  if (coarse && ((known(cores) && cores <= 4) || (known(memory) && memory <= 3))) return "lite";
  // Demand evidence for the highest tier. Safari/iOS and some privacy modes
  // omit deviceMemory; those devices receive the balanced renderer instead.
  if (known(memory) && memory >= 8 && known(cores) && cores >= 8) return "high";
  return "balanced";
}

export function lowerGraphics(tier) {
  return tier === "high" ? "balanced" : "lite";
}

const costs = { lite: 0, balanced: 1, high: 2 };
export function capGraphics(wanted, cap) {
  return costs[wanted] < costs[cap] ? wanted : cap;
}

export const graphicsPreferenceKey = "learnhive-graphics-v1";

export function readGraphicsPreference(storage) {
  try {
    return storage?.getItem(graphicsPreferenceKey) === "lite" ? "lite" : "auto";
  } catch {
    return "auto";
  }
}

export function rememberGraphicsPreference(storage, mode) {
  try {
    storage?.setItem(graphicsPreferenceKey, mode === "lite" ? "lite" : "auto");
  } catch {
    // Rendering controls still work when local storage is unavailable.
  }
}

/** Queue the optional scene only after a painted frame, then ask for idle. */
export function afterFirstPaint(callback, browser = window) {
  let first, second, idle, timer, cancelled = false;
  first = browser.requestAnimationFrame(() => {
    second = browser.requestAnimationFrame(() => {
      const start = () => { if (!cancelled) callback(); };
      if (typeof browser.requestIdleCallback === "function") idle = browser.requestIdleCallback(start, { timeout: 1100 });
      else timer = browser.setTimeout(start, 120);
    });
  });
  return () => {
    cancelled = true;
    if (first != null) browser.cancelAnimationFrame(first);
    if (second != null) browser.cancelAnimationFrame(second);
    if (idle != null) browser.cancelIdleCallback?.(idle);
    if (timer != null) browser.clearTimeout(timer);
  };
}
