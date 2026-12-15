# Terracotta Hive graphics

The illustrated atrium and navigation appear before the optional WebGL renderer. Auto uses capability hints already available to the browser: core count, memory when reported, pointer type and connection data-saver/speed. This is not a hardware benchmark. The hints never leave the browser. Missing hints use a conservative tier rather than assuming a fast device.

| Path | What it loads | Mobile drawing ceiling | Lighting |
| --- | --- | ---: | --- |
| Lightweight | SVG, CSS and accessible room navigation; no Three.js | No GPU draw target | Baked shadows and sunlight; no SVG turbulence, blending passes or continuous animations |
| Balanced | Deferred Three.js, when available | 540,000 pixels, at most 1.2× DPR | Lower-cost reflection and shadow settings, direct render without a post-process allocation |
| High | Deferred Three.js with the richer material and lighting pipeline | 1,080,000 pixels, at most 1.8× DPR | Reflections, 1024 mobile shadow map, richer lighting, highlight diffusion and color grading |

Both the landing scene and Explore check the same canvas they render into. A missing renderer string, masked WebGL capabilities, Apple Silicon or integrated graphics are not reasons to skip animation. Only recognizable CPU rasterizers or an unavailable WebGL2 context go directly to the illustrated landing and software campus. Explore retries without multisampling if needed. The initial viewport uses a finite camera arrival; the lighter illustration keeps a CSS transition without loading extra assets. The operating system and the Directory's reduced-motion control disable automatic movement, including projector and character idle motion in Explore; walking and deliberate controls still work.

WebGL uses on-demand draws, stops work while hidden and steps down if active camera motion repeatedly misses its frame budget. Balanced tries a smaller render target before giving up on native rendering. An unsupported or lost context keeps the illustrated room usable. The menu's **Graphics → Lightweight** control skips WebGL at the next visit, too. Physical phone performance still varies with available memory, OS and GPU.

Run policy and API regression tests locally:

```sh
node --test src/hive/graphicsPolicy.test.mjs src/services/contracts.test.mjs
npm run build
```

The private preview does not replace the original Vercel deployment or its backend configuration.
