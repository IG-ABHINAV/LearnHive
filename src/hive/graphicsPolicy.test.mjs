import test from "node:test";
import assert from "node:assert/strict";
import {
  afterFirstPaint, browserGraphics, capGraphics, initialGraphics, lowerGraphics, sceneContext,
  readGraphicsPreference, rememberGraphicsPreference,
} from "./graphicsPolicy.mjs";

test("auto selects low-cost art on constrained profiles without any GPU probe", () => {
  for (const hints of [
    { memory: 2, cores: 8 }, { coarse: true, memory: 3, cores: 8 },
    { coarse: true, memory: 4, cores: 4 }, { saveData: true, memory: 16, cores: 16 },
    { effectiveType: "2g", memory: 16, cores: 16 }, { effectiveType: "3g", cores: 12 },
  ]) assert.equal(initialGraphics(hints), "lite");
});
test("unknown devices are balanced; high requires both credible hints", () => {
  for (const hints of [{}, { cores: 8 }, { memory: 8 }, { memory: 4, cores: 8 }, { memory: NaN, cores: Infinity }])
    assert.equal(initialGraphics(hints), "balanced");
  assert.equal(initialGraphics({ memory: 8, cores: 8, coarse: true, effectiveType: "4g" }), "high");
});
test("performance can drop only in one direction and poor network wins", () => {
  assert.equal(lowerGraphics("high"), "balanced");
  assert.equal(lowerGraphics("balanced"), "lite");
  assert.equal(lowerGraphics("lite"), "lite");
  assert.equal(capGraphics("high", "balanced"), "balanced");
  assert.equal(capGraphics("balanced", "lite"), "lite");
  assert.equal(capGraphics("lite", "high"), "lite");
});
test("lite preference persists when allowed and never blocks on storage failure", () => {
  const map = new Map();
  const storage = { getItem: k => map.get(k), setItem: (k, v) => map.set(k, v) };
  assert.equal(readGraphicsPreference(storage), "auto");
  rememberGraphicsPreference(storage, "lite");
  assert.equal(readGraphicsPreference(storage), "lite");
  rememberGraphicsPreference(storage, "invalid");
  assert.equal(readGraphicsPreference(storage), "auto");
  const denied = { getItem() { throw Error("denied"); }, setItem() { throw Error("denied"); } };
  assert.equal(readGraphicsPreference(denied), "auto");
  assert.doesNotThrow(() => rememberGraphicsPreference(denied, "lite"));
});
test("the native chunk is eligible only after a paint and an idle callback", () => {
  const frames = [];
  const idle = [];
  const b = { requestAnimationFrame: cb => frames.push(cb), cancelAnimationFrame() {},
    requestIdleCallback: cb => idle.push(cb), cancelIdleCallback() {} };
  let started = 0;
  afterFirstPaint(() => started++, b);
  assert.equal(started, 0);
  frames.shift()();
  assert.equal(idle.length, 0);
  frames.shift()();
  assert.equal(started, 0);
  idle.shift()();
  assert.equal(started, 1);
  const cancel = afterFirstPaint(() => started++, b);
  frames.shift()(); frames.shift()();
  cancel(); idle.shift()();
  assert.equal(started, 1);
});
test("browsers without requestIdleCallback use a cancelable timer", () => {
  const frames = [];
  const timers = [];
  const b = { requestAnimationFrame: cb => frames.push(cb), cancelAnimationFrame() {},
    setTimeout: cb => timers.push(cb), clearTimeout() {} };
  let started = 0;
  afterFirstPaint(() => started++, b);
  frames.shift()(); frames.shift()();
  assert.equal(started, 0);
  timers.shift()();
  assert.equal(started, 1);
});

test("same capability policy for Safari-style missing RAM, coarse input and reduced data", () => {
  const device = { navigator: { hardwareConcurrency: 8 } };
  assert.equal(browserGraphics(device), "balanced");
  device.navigator.hardwareConcurrency = 4;
  assert.equal(browserGraphics(device), "balanced");
  device.matchMedia = q => ({ matches: q === "(pointer: coarse)" });
  assert.equal(browserGraphics(device), "lite");
  device.navigator.deviceMemory = 8;
  device.navigator.hardwareConcurrency = 12;
  device.matchMedia = q => ({ matches: q === "(prefers-reduced-data: reduce)" });
  assert.equal(browserGraphics(device), "lite");
  device.navigator.connection = { saveData: true };
  device.matchMedia = () => ({ matches: false });
  assert.equal(browserGraphics(device), "lite");
});

function mockContext(name) {
  return {
    RENDERER: 1,
    getExtension: () => ({ UNMASKED_RENDERER_WEBGL: 2 }),
    getParameter: key => key === 2 ? name : "WebKit WebGL",
  };
}

test("real WebGL2, not a dedicated GPU name or CPU count, enables motion", () => {
  const names = ["Apple GPU", "Apple M1", "Apple M2 Pro", "Apple M3 Max", "Apple M4", "ANGLE (Apple, ANGLE Metal Renderer: Apple M5, Unspecified Version)",
    "Apple M6", "Intel Iris Xe Graphics", "AMD Radeon 780M", "Qualcomm Adreno", "Mali-G78", "WebKit WebGL", ""];
  for (const name of names) {
    const gl = mockContext(name);
    let calls = 0;
    const canvas = { getContext(type, options) {
      calls++;
      assert.equal(type, "webgl2");
      assert.equal(options.powerPreference, "default");
      return gl;
    }};
    assert.equal(sceneContext(canvas), gl, name);
    assert.equal(calls, 1);
  }
});
test("hidden or denied renderer info leaves the live context eligible", () => {
  for (const getExtension of [() => null, () => { throw Error("denied"); }]) {
    const gl = { ...mockContext("hidden"), getExtension };
    assert.equal(sceneContext({ getContext: () => gl }), gl);
  }
});
test("explicit software renderers and failed/lost contexts take the fallback", () => {
  for (const name of ["ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)))", "llvmpipe (LLVM)", "Mesa softpipe",
    "Microsoft Basic Render Driver", "Microsoft WARP", "Apple Software Renderer", "Software Rasterizer", "swrast"]) {
    assert.equal(sceneContext({ getContext: () => mockContext(name) }), null, name);
  }
  assert.equal(sceneContext({ getContext: () => null }), null);
  assert.equal(sceneContext({ getContext: () => { throw Error("blocked"); } }), null);
  assert.equal(sceneContext({ getContext: () => ({ isContextLost: () => true }) }), null);
});
test("WebGL2 retries on the same canvas when antialiasing is unavailable", () => {
  const aa = [];
  const gl = mockContext("Apple GPU");
  const canvas = { getContext(type, options) {
    aa.push(options.antialias);
    return options.antialias ? null : gl;
  }};
  assert.equal(sceneContext(canvas, true), gl);
  assert.deepEqual(aa, [true, false]);
});
