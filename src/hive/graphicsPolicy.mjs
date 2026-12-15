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

export const reducedDataQuery = "(prefers-reduced-data: reduce)";

export function dataSaver(browser = globalThis) {
  return !!(browser.navigator?.connection?.saveData || browser.matchMedia?.(reducedDataQuery).matches);
}

export function browserGraphics(browser = globalThis) {
  const { deviceMemory, hardwareConcurrency, connection } = browser.navigator || {};
  return initialGraphics({
    memory: deviceMemory,
    cores: hardwareConcurrency,
    coarse: browser.matchMedia?.("(pointer: coarse)").matches,
    saveData: dataSaver(browser),
    effectiveType: connection?.effectiveType,
  });
}

// Inspect the renderer we will actually draw with, never a throwaway context.
// A masked renderer, a missing debug extension or "Apple GPU" is not evidence
// of software rendering. No user agent, model whitelist or renderer telemetry.
const softwareRenderer = /\b(swiftshader|llvmpipe|softpipe|swrast|software rasterizer|microsoft basic render driver|microsoft warp|apple software renderer)\b/i;

export function sceneContext(canvas, antialias = false) {
  function open(aa) {
    try {
      return canvas.getContext("webgl2", { alpha: false, antialias: aa, powerPreference: "default" });
    } catch {
      return null;
    }
  }
  // Some drivers can create a normal WebGL2 context but not a multisampled one.
  const gl = open(antialias) || (antialias ? open(false) : null);
  if (!gl || gl.isContextLost?.()) return null;
  try {
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = gl.getParameter(ext?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER);
    if (softwareRenderer.test(renderer)) return null;
  } catch {
    // Privacy settings may explicitly deny access to renderer info.
  }
  return gl;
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
