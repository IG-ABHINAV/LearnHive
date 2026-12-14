import test from "node:test";
import assert from "node:assert/strict";
import {
  afterFirstPaint, capGraphics, initialGraphics, lowerGraphics,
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
