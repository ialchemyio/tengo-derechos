// Device tiers, after Shopify's Editions sites: decide once how much GPU work a visitor's device
// gets, instead of shipping one scene to everyone.
//   0  still image only: no WebGL, a software renderer, reduced motion or Save-Data
//   1  phone / low memory: smallest assets, dpr 1
//   2  mid laptop or tablet: dpr up to 1.5
//   3  desktop with a real GPU: full quality, dpr up to 2
// Server render and first client render always say tier 0, so the still image is the SSR output
// and nothing flashes. Read it with useDeviceTier().
"use client";

import { useSyncExternalStore } from "react";

export type Tier = 0 | 1 | 2 | 3;

/** Max devicePixelRatio per tier. Pass to R3F as `dpr={[1, DPR_CAP[tier]]}`. */
export const DPR_CAP: Record<Tier, number> = { 0: 1, 1: 1, 2: 1.5, 3: 2 };

let cached: Tier | null = null;

function detect(): Tier {
  if (cached !== null) return cached;
  cached = measure();
  return cached;
}

function measure(): Tier {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return 0;
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  if (nav.connection?.saveData) return 0;

  let renderer = "";
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    if (!gl) return 0;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    renderer = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)).toLowerCase();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    return 0;
  }
  // Software rendering: the scene would run on the CPU, so the still image is the better page.
  if (/swiftshader|llvmpipe|software|basic render/.test(renderer)) return 0;

  // Device class comes from the screen, not the window: a narrow desktop window is still a desktop.
  const coarse = matchMedia("(pointer: coarse)").matches;
  const narrow = Math.min(screen.width, screen.height) < 768;
  const memory = nav.deviceMemory ?? 8; // Safari and Firefox don't report it
  const cores = navigator.hardwareConcurrency ?? 4;
  if (narrow || memory <= 4 || cores <= 4) return 1;
  if (coarse || memory < 8) return 2;
  return 3;
}

const subscribe = () => () => {};

export function useDeviceTier(): Tier {
  return useSyncExternalStore(subscribe, detect, () => 0);
}
