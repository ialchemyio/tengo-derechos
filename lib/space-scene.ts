// The home page's walk: a house you cross by scrolling, from before dawn to full morning. Ported from the owner's
// scroll4d kit (local-site-blueprint/kit/scroll4d) and given its own world: open roofs, plaster in flat color, and a
// sun that rises with the scroll and throws the shape of every doorway across the floor.
//
// All unlit shaders. Sun, sky light and lamps are computed in the shader from the building's own dimensions, so there
// are no real lights, shadow maps or post-processing. The floor's reflection is a mirrored copy of the building under
// a half-transparent floor.

import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Tier } from "./device-tier";
import { buildPlaza, skyline } from "./space-plaza";
import { hospitalBed, patrolCar } from "./space-props";
import { ENTER, PER_ROOM, TERRACE, type SpaceCard, type SpaceRoom } from "./space";

type Opts = {
  canvas: HTMLCanvasElement;
  tier: Tier;
  rooms: SpaceRoom[];
  /** font family of the headings, for the cards and the names over the doors */
  font: string;
  logo: string;
  sayLabel: string;
  /** two short lines painted over the front door */
  welcome: string[];
  /** how far the visitor has scrolled into the walk, in screen heights */
  getWalk: () => number;
  onReady: () => void;
  /** the browser took the GPU back; nothing more will draw on this canvas */
  onLost: () => void;
  /** -2 at the entrance, -1 walking to the door, then the room number, rooms.length on the terrace */
  onRoom: (i: number) => void;
  onFocus: (c: SpaceCard | null) => void;
  onHover: (on: boolean, x: number, y: number) => void;
  /** a card picked from the entrance ring */
  onPickRing: (c: SpaceCard) => void;
};
export type SpaceScene = {
  step: (d: number) => void;
  open: (room: number, n: number) => void;
  /** open a card once the walk has settled at a scroll position */
  openAt: (room: number, n: number, walk: number) => void;
  release: () => void;
  dispose: () => void;
};

const FACADE_Z = -9;
const LEN = 15;
const THICK = 0.5;
const EYE = 1.8;
const H = 5.4;
const DOOR_H = 4;
const RING_Y = 1.8;
const BEAM = LEN / 7; // spacing of the roof beams
const FRAME = 0.035;
const RATIO = 0.8; // card width / height

const clamp = THREE.MathUtils.clamp;
const lerp = THREE.MathUtils.lerp;
const smooth = (a: number, b: number, x: number) => THREE.MathUtils.smoothstep(x, a, b);
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// Three moments of the same morning: before dawn, sunrise, day.
const HOURS = [
  { top: "#14203c", low: "#d8724c", amb: "#8f8fb4", ambK: 0.62, sun: "#ff9a5c", sunK: 1.5, lamp: 1.15, tan: 0.27 },
  { top: "#4f78b0", low: "#ffc39a", amb: "#cfc8d6", ambK: 0.66, sun: "#ffc890", sunK: 1.25, lamp: 0.45, tan: 0.45 },
  { top: "#86b2de", low: "#fff0da", amb: "#eae8ee", ambK: 0.72, sun: "#ffe9c6", sunK: 0.95, lamp: 0.1, tan: 0.74 },
].map((h) => ({ ...h, top: new THREE.Color(h.top), low: new THREE.Color(h.low), amb: new THREE.Color(h.amb), sun: new THREE.Color(h.sun) }));

const VERT = /* glsl */ `
  varying vec3 vW; varying vec3 vN;
  void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }
`;

export function mountSpace(o: Opts): SpaceScene {
  const { canvas, tier, rooms } = o;
  const N = rooms.length;
  const portrait = canvas.clientWidth / Math.max(1, canvas.clientHeight) < 0.85;
  // A phone sees a narrow slice, so it gets a narrower house with the doors closer to the cards.
  const HALF = portrait ? 3.5 : 5.4;
  const DOOR = portrait ? 1.15 : 1.9;
  const END_Z = FACADE_Z - N * LEN; // the last door
  const BACK_Z = END_Z - 14; // the terrace's far wall
  const street = skyline(portrait, HALF, DOOR);

  const LIGHT = /* glsl */ `
    uniform vec3 uTop, uLow, uAmb, uSunC; uniform vec3 uSun; uniform float uLamp, uTime, uExpo;
    float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
      return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
    float fbm(vec2 p){ return noise(p) * .5 + noise(p * 2.1 + 7.) * .27 + noise(p * 4.3 + 3.) * .15 + noise(p * 9.1) * .08; }
    float px(float e, float d){ return smoothstep(-e, e, d); }
    ${street.glsl}
    // the lamps of the square: warm, near, and out by the time the sun is up
    vec3 lampsAt(vec3 p, vec3 n){
      if (p.z < ${(FACADE_Z - 0.4).toFixed(2)}) return vec3(0.);
      float s = 0.; vec3 d; float q;
      ${street.lamps.map((l) => `d = vec3(${l.map((x) => x.toFixed(2)).join(",")}) - p; q = dot(d, d); s += max(dot(n, d) / sqrt(q) * .7 + .3, 0.) / (.8 + q * .2);`).join(" ")}
      return vec3(1., .64, .34) * uLamp * s * 1.25;
    }
    vec3 skyAt(vec3 d){
      float a = max(dot(d, normalize(uSun)), 0.);
      return mix(uLow, uTop, pow(smoothstep(-.02, .62, clamp(d.y, 0., 1.)), .72)) + uSunC * (.34 * pow(a, 9.) + .5 * pow(a, 90.));
    }
    // film: cool shadows, warm lights, and highlights that roll off instead of clipping to white
    vec3 grade(vec3 c){
      c *= uExpo;
      float l = dot(c, vec3(.3, .55, .15));
      c *= mix(vec3(.93, .96, 1.08), vec3(1.02, 1., .965), smoothstep(.0, .5, l));
      return mix(c, .62 + .38 * tanh((c - .62) / .38), step(.62, c));
    }
    // Does the sun reach this point? Over the wall on the sun's side and over (or through the door of) the wall ahead.
    float sunAt(vec3 p){
      float e = .02 + distance(p.xz, cameraPosition.xz) * .002;
      if (p.z < ${END_Z.toFixed(2)}) return px(e * 3., p.y + uSun.y * (p.z - (${BACK_Z.toFixed(2)})) - 4.6);
      bool yard = p.z > ${FACADE_Z.toFixed(2)};
      float k = floor((${FACADE_Z.toFixed(2)} - p.z) / ${LEN.toFixed(2)});
      float z1 = yard ? ${FACADE_Z.toFixed(2)} : ${FACADE_Z.toFixed(2)} - (k + 1.) * ${LEN.toFixed(2)};
      float t = max(p.z - z1, 0.), y = p.y + uSun.y * t, x = p.x + uSun.x * t;
      float over = px(e * 2. + min(t * .012, .16), y - (yard ? roofline(x) : ${H.toFixed(2)}));
      // roof beams lay bars of shade across the room
      if (!yard) { float up = max(5.18 - p.y, 0.) / uSun.y, zb = p.z - up, m = abs(fract((${FACADE_Z.toFixed(2)} - zb) / ${BEAM.toFixed(4)}) - .5) * ${BEAM.toFixed(4)}; over *= 1. - .62 * px(.02 + up * .012, .07 + .08 / uSun.y - m); }
      float soft = e + min(t * .011, .13); // the further from the wall that casts it, the softer the edge
      float door = px(soft, ${DOOR.toFixed(2)} - abs(x)) * px(soft, ${DOOR_H.toFixed(2)} - y);
      float side = yard ? 1. : px(e * 2., p.y + uSun.y * max((${HALF.toFixed(2)} - p.x) / max(uSun.x, .01), 0.) - ${H.toFixed(2)});
      // through the door the light has already cleared the side wall if it lands inside the opening
      side = max(side, step(x, ${HALF.toFixed(2)}));
      return max(over, door) * side;
    }
    // morning air: thickens with distance, glows toward the sun, and shows the shafts the sun cuts through it
    vec3 haze(vec3 c, vec3 w){
      vec3 eye = vec3(cameraPosition.x, abs(cameraPosition.y), cameraPosition.z), v = w - eye; float d = length(v);
      #ifdef SHAFTS
      float reach = min(d, 16.), lit = 0., j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
      for (int i = 0; i < 6; i++) lit += sunAt(eye + v / d * reach * (float(i) + j) / 6.);
      c += uSunC * lit / 6. * .075 * (1. - exp(-reach * .16)) * (.35 + .65 * pow(max(dot(v / d, normalize(uSun)), 0.), 2.));
      #endif
      float s = pow(max(dot(v / d, normalize(uSun)), 0.), 7.);
      return mix(c, uLow * .9 + uSunC * .34 * s, (.62 + .2 * s) * (1. - exp(-pow(d * (.0125 + .009 * s), 2.))));
    }
  `;
  const shafts = tier === 3 ? "#define SHAFTS\n" : "";
  const WALL_FRAG = shafts + /* glsl */ `
    varying vec3 vW; varying vec3 vN;
    uniform vec3 uColor; uniform float uH, uBounce; uniform vec3 uC[6]; uniform vec3 uS[6]; uniform float uUp[6];
    ${LIGHT}
    void main(){
      float s = vW.y < 0. ? -1. : 1.;
      vec3 w = vec3(vW.x, abs(vW.y), vW.z), n = normalize(vec3(vN.x, vN.y * s, vN.z));
      float lamp = 0., shade = 0.;
      for (int i = 0; i < 6; i++) {
        vec3 d = w - uC[i];
        float along = mix(d.z, d.x, uS[i].z), off = abs(mix(d.x, d.z, uS[i].z));
        float here = 1. - smoothstep(.15, .6, off);
        float down = uC[i].y + uS[i].y + .95 - w.y, spread = uS[i].x * .7 + .34 * max(down, 0.);
        lamp += here * exp(-pow(abs(along) / spread, 2.4)) * smoothstep(-.1, .75, down) / (1. + .16 * down * down);
        vec2 q = abs(vec2(along + .05, d.y + .08)) - uS[i].xy;
        shade = max(shade, uUp[i] * here * .5 * exp(-max(length(max(q, 0.)) + min(max(q.x, q.y), 0.), 0.) * 9.));
      }
      // hand-trowelled plaster: broad soft clouds and a fine tooth
      vec2 g = vec2(w.x + w.z, w.y);
      float grain = noise(g * vec2(.7, 1.1)) * .5 + noise(g * 4.3) * .3 + noise(g * 23.) * .2;
      float sky = mix(.72, 1.08, smoothstep(0., uH, w.y)) * (1. - .22 * exp(-w.y * 3.2)); // open roof: brighter near the top
      float sun = sunAt(w + n * .03) * max(dot(n, normalize(uSun)), 0.);
      // the trowel's marks catch light that comes from the side
      float relief = (noise(g * 5. + vec2(.09, .12)) - noise(g * 5.)) + .6 * (noise(g * 14. + .1) - noise(g * 14.));
      // corners hold shadow, and the sunlit floor throws warm light back up the wall
      float inside = step(w.z, ${FACADE_Z.toFixed(2)}) * step(${END_Z.toFixed(2)}, w.z) * step(abs(w.x), ${(HALF + 0.01).toFixed(2)});
      float kz = mod(${FACADE_Z.toFixed(2)} - w.z, ${LEN.toFixed(2)});
      float corner = abs(n.z) > .5 ? ${HALF.toFixed(2)} - abs(w.x) : mix(9., min(kz, ${LEN.toFixed(2)} - kz) - ${(THICK / 2).toFixed(2)}, step(${(HALF - 0.1).toFixed(2)}, abs(w.x)));
      float ao = 1. - inside * .36 * exp(-max(corner, 0.) * 1.7);
      vec3 bounce = uSunC * .2 * exp(-w.y * .8) * inside;
      vec3 c = uColor * (.9 + grain * .2) * (1. + relief * (.12 + .5 * lamp * uLamp + .7 * sun)) * (uAmb * sky * ao + bounce + uSunC * sun * 1.6 + vec3(1., .74, .46) * lamp * uLamp * 1.1 + uSunC * uBounce * (1.15 - w.y * .1) + lampsAt(w, n)) * (1. - shade);
      gl_FragColor = vec4(grade(haze(c, w)), 1.);
      #include <colorspace_fragment>
    }
  `;
  const SOLID_FRAG = shafts + /* glsl */ `
    varying vec3 vW; varying vec3 vN; uniform vec3 uColor; uniform float uGlow, uGloss, uKind;
    ${LIGHT}
    void main(){
      float s = vW.y < 0. ? -1. : 1.;
      vec3 w = vec3(vW.x, abs(vW.y), vW.z), n = normalize(vec3(vN.x, vN.y * s, vN.z));
      float face = .74 + .26 * n.y + .1 * abs(n.x);
      vec3 base = uColor, v = normalize(w - vec3(cameraPosition.x, cameraPosition.y * s, cameraPosition.z)); float gloss = uGloss, nv = max(dot(n, -v), 0.);
      vec2 q = abs(n.z) > .6 ? w.xy : abs(n.x) > .6 ? w.zy : w.xz;
      if (uKind == 1. || uKind == 2.) { // wood, grain up or along
        if (uKind == 2.) q = vec2(q.y, q.x);
        float g = noise(vec2(q.x * 30. + noise(q * 2.) * 2.5, q.y * 1.7)); base *= .68 + .5 * g + .12 * noise(q * vec2(90., 5.)); gloss *= .5 + g;
      } else if (uKind == 3.) base *= .74 + .3 * noise(q * 3.4) + .16 * noise(q * 13.) + .1 * noise(q * 46.); // carved stone
      else if (uKind == 4.) { // painted tiles: a star in each, no two glazed quite the same
        vec2 g = (abs(n.y) > .75 ? w.xz : vec2(abs(n.x) > .6 ? w.z : w.x, w.y)) / .34, id = floor(g), t = fract(g) - .5; float a = atan(t.y, t.x), r = length(t), e = .012 + distance(w, cameraPosition) * .0022;
        vec3 blue = vec3(.09, .2, .46); float star = px(e, .2 + .1 * cos(a * 8.) - r), dotc = px(e, .075 - r), corner = px(e, .2 - length(abs(t) - .5)), rim = px(e, .035 - abs(length(abs(t) - .5) - .27));
        vec3 k = mix(mix(uColor, blue, max(star, rim)), vec3(.86, .5, .12), max(dotc, corner));
        float grout = px(e, max(abs(t.x), abs(t.y)) - .485), far = smoothstep(9., 24., distance(w, cameraPosition));
        base = mix(mix(k, vec3(.55, .48, .42), grout), mix(uColor, blue, .4), far * .7) * (.88 + .2 * hash(id)); gloss *= 1. - grout; n = normalize(n + vec3(hash(id) - .5, hash(id + 3.) - .5, 0.) * .05);
      } else if (uKind == 5.) base *= .88 + .16 * noise(q * 70.) + .5 * pow(1. - nv, 2.5); // cloth: a soft edge where the fibres catch light
      else if (uKind == 6.) { // plush: short pile that breaks up the light and glows at its edge
        float p = noise(q * 85.) * .6 + noise(q * 190.) * .4; base *= .62 + .55 * p + .75 * pow(1. - nv, 2.2);
        n = normalize(n + .5 * (vec3(noise(q * 120.), noise(q * 120. + 9.), noise(q * 120. + 21.)) - .5));
      }
      vec3 c = base * (uAmb * face * mix(.78, 1., smoothstep(0., 1.4, w.y)) + uSunC * sunAt(w + n * .02) * max(dot(n, normalize(uSun)), 0.) * 1.5 + vec3(1., .74, .46) * uLamp * .16 * max(-n.x * sign(w.x) + .3, 0.) + lampsAt(w, n));
      if (gloss > 0.) {
        // paint, glass and metal pick up the sky, more at a glancing angle; low reflections see the walls instead
        vec3 r = reflect(v, n);
        float f = clamp(.045 * gloss + pow(1. - nv, 5.) * .8 * min(gloss, 1.), 0., .85);
        c = mix(c, mix(uAmb * .22, skyAt(r), smoothstep(.02, .5, r.y)), f);
        c += uSunC * pow(max(dot(r, normalize(uSun)), 0.), 160.) * sunAt(w + n * .02) * .9;
      }
      gl_FragColor = vec4(mix(grade(haze(c, w)), uColor, uGlow), 1.);
      #include <colorspace_fragment>
    }
  `;
  const FLOOR_FRAG = shafts + /* glsl */ `
    varying vec3 vW; uniform vec3 uWall[${N}]; ${LIGHT}
    void main(){
      vec3 v = normalize(cameraPosition - vW);
      float far = distance(vW, cameraPosition) * .0016;
      vec2 g = abs(fract(vec2(vW.x + .75, vW.z) / 1.5) - .5) * 1.5;
      float joint = 1. - smoothstep(0., .01 + far, .75 - max(g.x, g.y));
      float tint = hash(floor(vec2(vW.x + .75, vW.z) / 1.5)) - .5;
      float vein = noise(vW.xz * 1.1) * .5 + noise(vW.xz * 6.) * .3 + noise(vW.xz * 24.) * .2;
      float sun = sunAt(vec3(vW.x, .01, vW.z));
      vec3 stone = vec3(.60, .44, .33) * (.78 + vein * .34 + tint * .16) * (1. - joint * .4);
      bool yard = vW.z > ${FACADE_Z.toFixed(2)};
      if (yard) { // the square is laid in rings around the fountain
        float r = length(vW.xz), ring = r / .46, ri = floor(ring), cells = floor(6.2832 * max(ri, 1.) * .46 / .62), an = (atan(vW.z, vW.x) / 6.2832 + .5) * cells + hash(vec2(ri, 4.));
        float gap = min((.5 - abs(fract(ring) - .5)) * .46, (.5 - abs(fract(an) - .5)) * 6.2832 * r / cells), id = hash(vec2(ri, mod(floor(an), cells)));
        float band = step(3.5, mod(ri + 1., 5.)), detail = 1. - smoothstep(12., 30., distance(vW, cameraPosition));
        joint = (1. - smoothstep(.006, .03 + far, gap)) * detail; tint = (id - .5) * detail;
        stone = mix(vec3(.62, .47, .37), vec3(.43, .24, .19), band * .75) * (.76 + vein * .34 + tint * .34) * (1. - joint * .5) * (1. + .1 * smoothstep(.02, .1, gap) * detail);
      }
      // colour from the painted walls spills onto the stone beside them, and the stone darkens where they meet
      float k = floor((${FACADE_Z.toFixed(2)} - vW.z) / ${LEN.toFixed(2)}), edge = ${HALF.toFixed(2)} - abs(vW.x);
      vec3 spill = vec3(0.);
      for (int i = 0; i < ${N}; i++) spill += uWall[i] * step(abs(k - float(i)), .1);
      float inside = step(0., k) * step(k, ${(N - 1).toFixed(1)}) * step(0., edge);
      vec3 c = stone * (uAmb * .8 * (1. - inside * .4 * exp(-edge * 2.6)) + uSunC * sun * 1.15 + spill * inside * .55 * exp(-edge * .75) + lampsAt(vec3(vW.x, .01, vW.z), vec3(0., 1., 0.)));
      float a = mix(.5, .93, pow(clamp(v.y, 0., 1.), .6)) + joint * .1;
      a = clamp(a + (vein - .5) * .22, 0., 1.); // worn unevenly, so it does not mirror like glass
      if (yard) a = mix(a, 1., .5 + joint * .4);
      a = mix(a, 1., sun * .55);
      gl_FragColor = vec4(grade(haze(c, vW)), min(a, 1.));
      #include <colorspace_fragment>
    }
  `;
  const SKY_FRAG = /* glsl */ `
    varying vec3 vW; ${LIGHT}
    void main(){
      vec3 d = normalize(vec3(vW.x, abs(vW.y), vW.z) - vec3(cameraPosition.x, 0., cameraPosition.z));
      float h = clamp(d.y, 0., 1.), a = max(dot(d, normalize(uSun)), 0.);
      vec3 c = skyAt(d);
      c = mix(c, vec3(1., .95, .84) * 1.25, smoothstep(.99905, .9993, a));
      // long dawn clouds, lit from below by a sun that is still under them
      vec2 q = vec2(d.x * 1.5 / (h + .32), 3.4 / (h + .26)) + vec2(uTime * .006, 0.);
      float m = fbm(q + fbm(q * .7) * .7), cover = smoothstep(.47, .74, m) * smoothstep(.05, .2, h) * (1. - smoothstep(.62, .95, h));
      vec3 lit = mix(uTop, uLow, .55) * .96 + uSunC * (.1 + .42 * pow(a, 5.));
      c = mix(c, mix(lit, uTop * .82, smoothstep(.6, .9, m) * .55), cover * .72);
      gl_FragColor = vec4(grade(c), 1.);
      #include <colorspace_fragment>
    }
  `;
  // A card: a thin box that can bend to the ring's curve. The front shows the printed step.
  const CARD_VERT = /* glsl */ `
    uniform float uBend; varying vec2 vUv; varying vec3 vW; varying vec3 vN;
    void main(){
      vec3 p = position;
      if (uBend > .0005) { float r = 1. / uBend, a = p.x * uBend; p = vec3(sin(a) * (r + p.z), p.y, cos(a) * (r + p.z) - r); }
      vUv = uv; vN = normal;
      vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
    }
  `;
  const CARD_FRAG = /* glsl */ `
    uniform sampler2D uMap; uniform vec3 uPaper; uniform float uLift, uMirror;
    varying vec2 vUv; varying vec3 vW; varying vec3 vN; ${LIGHT}
    void main(){
      vec3 c = uPaper * .8;
      if (abs(vN.z) > .5) c = texture2D(uMap, vUv, uMirror * (1. + abs(vW.y) * 1.4)).rgb;
      // lit enough to read at any hour
      c *= mix(vec3(1.), uAmb + vec3(1., .8, .58) * uLamp * .55, .42) * (.94 + uLift * .1);
      gl_FragColor = vec4(grade(haze(c, vec3(vW.x, abs(vW.y), vW.z))), 1.);
      #include <colorspace_fragment>
    }
  `;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setClearColor("#14203c");
  let dpr = Math.min(devicePixelRatio, tier === 3 ? 2 : tier === 2 ? 1.5 : 1.75);
  renderer.setPixelRatio(dpr);

  const scene = new THREE.Scene();
  const building = new THREE.Group();
  const mirror = new THREE.Group();
  mirror.scale.y = -1;
  scene.add(building, mirror);
  const lens = portrait ? 60 : 46;
  const camera = new THREE.PerspectiveCamera(lens, 1, 0.1, 260);
  const day = {
    uTop: { value: new THREE.Color() }, uLow: { value: new THREE.Color() }, uAmb: { value: new THREE.Color() },
    uSunC: { value: new THREE.Color() }, uSun: { value: new THREE.Vector3(0.3, 0.3, -1) }, uLamp: { value: 1 }, uTime: { value: 0 }, uExpo: { value: 1 },
  };
  const setHour = (t: number) => {
    const i = t < 0.5 ? 0 : 1, f = clamp(t * 2 - i, 0, 1), a = HOURS[i], b = HOURS[i + 1];
    day.uTop.value.lerpColors(a.top, b.top, f);
    day.uLow.value.lerpColors(a.low, b.low, f);
    day.uAmb.value.lerpColors(a.amb, b.amb, f).multiplyScalar(lerp(a.ambK, b.ambK, f));
    day.uSunC.value.lerpColors(a.sun, b.sun, f).multiplyScalar(lerp(a.sunK, b.sunK, f));
    day.uLamp.value = lerp(a.lamp, b.lamp, f);
    day.uSun.value.set(lerp(0.12, 0.34, t), lerp(a.tan, b.tan, f), -1); // per metre walked toward the sun
  };
  setHour(0);

  const trash: { dispose: () => void }[] = [];
  const keep = <T extends { dispose: () => void }>(x: T) => (trash.push(x), x);

  /** Adds a mesh and its reflection. */
  const build = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, ry = 0) => {
    const a = new THREE.Mesh(keep(g), m);
    a.position.set(x, y, z);
    a.rotation.y = ry;
    building.add(a);
    const b = new THREE.Mesh(g, m);
    b.position.copy(a.position);
    b.rotation.copy(a.rotation);
    mirror.add(b);
    return [a, b] as const;
  };
  const solidMat = (color: string, glow = 0, gloss = 0, kind = 0) =>
    keep(new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: SOLID_FRAG, uniforms: { ...day, uColor: { value: new THREE.Color(color) }, uGlow: { value: glow }, uGloss: { value: gloss }, uKind: { value: kind } } }));

  // --- cards ---
  type Card = {
    data: SpaceCard;
    mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
    twin: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
    half: THREE.Vector2;
    pos: THREE.Vector3;
    quat: THREE.Quaternion;
    up: { value: number[] };
    slot: number;
    ring: number;
    lift: number;
  };
  const cards: Card[] = [];
  const ringData = rooms.flatMap((r) => r.cards.slice(1, 4));
  const RING_N = ringData.length;
  const RING_R = portrait ? 3.5 : 4.1;

  const wrap = (g: CanvasRenderingContext2D, text: string, width: number) => {
    const lines: string[] = [];
    let line = "";
    for (const word of text.split(" ")) {
      const next = line ? `${line} ${word}` : word;
      if (line && g.measureText(next).width > width) { lines.push(line); line = word; } else line = next;
    }
    return [...lines, line];
  };
  /** Cream cards say what to do. Red cards carry the words to say out loud, like the red cards people carry. */
  const print = (c: SpaceCard) => {
    const W = tier === 1 ? 512 : 768, T = W / RATIO, u = W / 100;
    const el = document.createElement("canvas");
    el.width = W;
    el.height = T;
    const g = el.getContext("2d")!;
    if ("wordSpacing" in g) g.wordSpacing = `${u * 0.9}px`; // the condensed cut sets words very close
    const say = !!c.say, room = rooms[c.room];
    const paper = say ? "#a42a1c" : "#fdf6e9", ink = say ? "#fff6ea" : "#1f2c44";
    g.fillStyle = paper;
    g.fillRect(0, 0, W, T);
    g.fillStyle = say ? "#fff6ea" : room.wall;
    g.fillRect(u * 9, u * 11, u * 82, u * 0.9);
    g.fillStyle = ink;
    g.textBaseline = "alphabetic";
    g.font = `800 condensed ${u * 20}px ${o.font}`;
    g.fillText(String(c.n), u * 9, u * 31);
    if (say) {
      g.font = `600 ${u * 6}px ${o.font}`;
      g.textAlign = "right";
      g.fillText(o.sayLabel, u * 91, u * 30);
      g.textAlign = "left";
    }
    const text = say ? `“${c.say}”` : c.command;
    let size = u * 16.4, lines: string[] = [];
    for (; size > u * 6; size -= u * 0.4) {
      g.font = `800 condensed ${size}px ${o.font}`;
      lines = wrap(g, text, u * 82);
      if (lines.length * size * 1.02 < T - u * 48 && lines.every((l) => g.measureText(l).width <= u * 82)) break;
    }
    lines.forEach((l, i) => g.fillText(l, u * 9, T - u * 11 - (lines.length - 1 - i) * size * 1.02));
    const t = keep(new THREE.CanvasTexture(el));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = Math.min(tier === 1 ? 4 : 12, renderer.capabilities.getMaxAnisotropy());
    return { t, paper };
  };

  const makeCard = (data: SpaceCard, slot: number, up: { value: number[] }) => {
    const { t, paper } = print(data);
    const k = data.room, objSide = k % 2 ? 1 : -1, wallSide = -objSide;
    const end = slot === 3 || slot === 4;
    const w = end ? Math.min(2.05, (HALF - DOOR) * 0.72) : portrait ? 1.95 : 2.15;
    const half = new THREE.Vector2(w / 2, w / RATIO / 2);
    const geo = keep(new THREE.BoxGeometry(w + FRAME * 2, w / RATIO + FRAME * 2, 0.05, 20, 1, 1));
    const uniforms = { ...day, uMap: { value: t }, uPaper: { value: new THREE.Color(paper) }, uBend: { value: 0 }, uLift: { value: 0 }, uMirror: { value: 0 } };
    const mat = keep(new THREE.ShaderMaterial({ vertexShader: CARD_VERT, fragmentShader: CARD_FRAG, uniforms }));
    const mat2 = keep(new THREE.ShaderMaterial({ vertexShader: CARD_VERT, fragmentShader: CARD_FRAG, uniforms: { ...uniforms, uMirror: { value: 1 } } }));
    const mesh = new THREE.Mesh(geo, mat), twin = new THREE.Mesh(geo, mat2);
    const ring = ringData.indexOf(data);
    mesh.frustumCulled = twin.frustumCulled = ring < 0; // the bend moves vertices outside the flat box
    building.add(mesh);
    mirror.add(twin);
    const z0 = FACADE_Z - k * LEN;
    const side = slot === 3 ? wallSide : slot === 4 ? -wallSide : slot === 5 ? objSide : wallSide;
    const pos = end
      ? new THREE.Vector3(side * (DOOR + (HALF - DOOR) / 2), 2.2, z0 - LEN + THICK / 2 + 0.05)
      : new THREE.Vector3(side * (HALF - 0.05), 2.2, z0 - [3.6, 7.3, 11, 0, 0, 12.4][slot]);
    const quat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), end ? 0 : (-side * Math.PI) / 2);
    const c: Card = { data, mesh, twin, half, pos, quat, up, slot, ring, lift: 0 };
    mesh.userData.card = c;
    for (const m of [mesh, twin]) { m.position.copy(pos); m.quaternion.copy(quat); }
    cards.push(c);
    return c;
  };

  // --- walls ---
  const wallMat = (color: string, hang: Card[], up: { value: number[] }, height = H, bounce = 0) =>
    keep(new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: WALL_FRAG, // one-sided: stepping back from a card can take you through the wall behind you
      uniforms: {
        ...day, uColor: { value: new THREE.Color(color) }, uH: { value: height }, uBounce: { value: bounce }, uUp: up,
        uC: { value: Array.from({ length: 6 }, (_, i) => hang[i]?.pos ?? new THREE.Vector3(0, -99, 999)) },
        uS: { value: Array.from({ length: 6 }, (_, i) => new THREE.Vector3(hang[i]?.half.x ?? 1, hang[i]?.half.y ?? 1, i === 3 || i === 4 ? 1 : 0)) },
      },
    }));
  const none = () => ({ value: [0, 0, 0, 0, 0, 0] });
  const wallWithDoor = (z: number, mat: THREE.Material, half: number, top: number) => {
    const v = (x: number, y: number) => new THREE.Vector2(x, y);
    // a notch, not a hole: a hole would leave a sill across the floor
    const s = new THREE.Shape([v(-half, 0), v(-half, top), v(half, top), v(half, 0), v(DOOR, 0), v(DOOR, DOOR_H), v(-DOOR, DOOR_H), v(-DOOR, 0)]);
    build(new THREE.ExtrudeGeometry(s, { depth: THICK, bevelEnabled: false }), mat, 0, 0, z - THICK / 2);
  };

  rooms.forEach((room, k) => {
    const up = none();
    const hang = room.cards.slice(0, 6).map((c, slot) => makeCard(c, slot, up));
    const mat = wallMat(room.wall, hang, up);
    const z0 = FACADE_Z - k * LEN;
    const side = new THREE.PlaneGeometry(LEN, H);
    build(side, mat, -HALF, H / 2, z0 - LEN / 2, Math.PI / 2);
    build(side.clone(), mat, HALF, H / 2, z0 - LEN / 2, -Math.PI / 2);
    wallWithDoor(z0 - LEN, mat, k === N - 1 ? 26 : HALF, H);
  });

  // --- what stands in each room, built from plain shapes ---
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, rx = 0) => {
    // real edges are never razor sharp: a small round catches a line of light
    const r = Math.min(w, h, d) * 0.22, g = r > 0.008 ? new RoundedBoxGeometry(w, h, d, 1, Math.min(r, 0.03)) : new THREE.BoxGeometry(w, h, d);
    if (rx) g.rotateX(rx);
    return g.translate(x, y, z);
  };
  const tube = (r: number, len: number, axis: "x" | "y" | "z", x: number, y: number, z: number, seg = 28) => {
    const g = new THREE.CylinderGeometry(r, r, len, seg);
    if (axis === "x") g.rotateZ(Math.PI / 2);
    if (axis === "z") g.rotateX(Math.PI / 2);
    return g.translate(x, y, z);
  };
  const place = (parts: THREE.BufferGeometry[], m: THREE.Material, x: number, z: number) => {
    const g = mergeGeometries(parts.map((p) => (p.index ? p.toNonIndexed() : p)));
    parts.forEach((p) => p.dispose());
    return build(g, m, x, 0, z);
  };
  const shadowMat = keep(new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `varying vec2 vUv; void main(){ vec2 q = max(abs(vUv - .5) - .3, 0.) / .2; gl_FragColor = vec4(.05, .03, .06, .5 * pow(max(1. - length(q), 0.), 1.6)); }`,
  }));
  const ground = (w: number, d: number, x: number, z: number) => {
    const s = new THREE.Mesh(keep(new THREE.PlaneGeometry(w * 1.6, d * 1.5)), shadowMat);
    s.rotation.x = -Math.PI / 2;
    s.position.set(x, 0.012, z);
    s.renderOrder = 6;
    scene.add(s);
  };
  // roof beams, and a small brass lamp over every card, where the pools of light on the walls come from
  rooms.forEach((_, k) => {
    const z0 = FACADE_Z - k * LEN;
    place(Array.from({ length: 7 }, (_, i) => box(HALF * 2 + 0.1, 0.16, 0.14, 0, 5.18, -(i + 0.5) * BEAM)), solidMat("#6b3f26", 0, 0, 2), 0, z0);
  });
  const brass = solidMat("#c99a4a", 0, 5);
  rooms.forEach((_, k) => {
    const parts = cards.filter((c) => c.data.room === k).flatMap((c) => {
      const y = c.pos.y + c.half.y + 0.2, end = c.slot === 3 || c.slot === 4, q = -Math.sign(c.pos.x);
      return end
        ? [tube(0.035, 0.6, "x", c.pos.x, y, c.pos.z + 0.24, 12), box(0.03, 0.03, 0.26, c.pos.x, y + 0.02, c.pos.z + 0.1)]
        : [tube(0.035, 0.6, "z", c.pos.x + q * 0.24, y, c.pos.z, 12), box(0.26, 0.03, 0.03, c.pos.x + q * 0.1, y + 0.02, c.pos.z)];
    });
    place(parts, brass, 0, 0);
  });
  const cream = solidMat("#f6ead6");
  let warrant: readonly THREE.Mesh[] = [], pulse: ((now: number) => void) | null = null;
  const props = { portrait, font: o.font, day, LIGHT, keep, build, place, box, tube, ground, solidMat };

  rooms.forEach((room, k) => {
    const z = FACADE_Z - k * LEN - 6.4, s = k % 2 ? 1 : -1; // the wall it stands against
    if (room.slug === "ice-at-door") {
      // a front door, shut, chain on. A paper comes under it.
      const x = s * HALF, q = -s;
      place([box(0.16, 3.5, 0.2, q * 0.08, 1.75, -1.02), box(0.16, 3.5, 0.2, q * 0.08, 1.75, 1.02), box(0.16, 0.2, 2.24, q * 0.08, 3.5, 0), box(0.5, 0.05, 2.5, q * 0.25, 0.025, 0)], cream, x, z);
      place([
        box(0.09, 3.3, 1.86, q * 0.05, 1.76, 0),
        ...[-0.44, 0.44].flatMap((dz) => [box(0.05, 1.16, 0.62, q * 0.11, 2.56, dz), box(0.05, 1.36, 0.62, q * 0.11, 0.98, dz)]),
      ], solidMat("#274b7a", 0, 0.8, 1), x, z);
      place([tube(0.075, 0.16, "x", q * 0.18, 1.62, 0.74), tube(0.035, 0.08, "x", q * 0.12, 2.05, 0), box(0.05, 0.09, 0.42, q * 0.13, 2.02, 0.74), ...Array.from({ length: 6 }, (_, i) => tube(0.022, 0.05, "z", q * 0.17, 1.98 - Math.sin((i / 5) * Math.PI) * 0.16, 0.6 + i * 0.075, 10))], solidMat("#d8a94a", 0, 6), x, z);
      warrant = place([box(0.78, 0.014, 0.6, 0, 0.02, 0)], solidMat("#fffdf6", 0.3), x, z);
      ground(0.8, 2.4, x + q * 0.3, z);
    }
    if (room.slug === "police-stop") {
      // a patrol car, stopped at the side
      pulse = patrolCar(props, s * (HALF - (portrait ? 1.08 : 1.75)), z, s);
      // the road's center line
      place(Array.from({ length: 5 }, (_, i) => box(0.13, 0.012, 1.4, 0, 0.012, 5 - i * 2.9)), solidMat("#f2c14e"), 0, z);
    }
    if (room.slug === "border-patrol") {
      // the wall itself: steel posts, one after another, open to the sky between them
      const x = s * (HALF - (portrait ? 0.7 : 1.2));
      place(Array.from({ length: 21 }, (_, i) => box(0.17, 4.7, 0.17, 0, 2.35, 4.4 - i * 0.44)).concat(box(0.24, 0.5, 9.2, 0, 4.62, 0)), solidMat("#7a3f28"), x, z);
      ground(0.5, 9, x, z);
    }
    if (room.slug === "medical") {
      // a bed, made up and waiting, with somebody's bear on it
      hospitalBed(props, s * (HALF - (portrait ? 0.95 : 1.7)), z, s);
    }
  });

  // --- the terrace: a table set for the family, and the sunrise ---
  build(new THREE.PlaneGeometry(52, 4.6), wallMat("#f7cf98", [], none(), 4.6, 0.34), 0, 2.3, BACK_Z);
  {
    const z = BACK_Z + 3.1, wood = solidMat("#9a5a33", 0, 0.8, 2), k = portrait ? 0.72 : 1;
    place([box(3 * k, 0.08, 1.15, 0, 0.8, 0), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => box(0.09, 0.78, 0.09, a * 1.36 * k, 0.39, b * 0.46)))], wood, 0, z);
    const chairs = [-0.8, 0, 0.8].flatMap((a) => [-1, 1].map((b) => [a * k * 1.15, b] as const));
    ["#b4532a", "#2f4f86", "#d79a35"].forEach((color, i) =>
      place(chairs.filter((_, j) => j % 3 === i).flatMap(([x, b]) => [
        box(0.44, 0.05, 0.42, x, 0.46, b * 0.86), box(0.44, 0.5, 0.04, x, 0.78, b * 1.06),
        ...[-1, 1].flatMap((c) => [box(0.045, 0.46, 0.045, x + c * 0.19, 0.23, b * 0.68), box(0.045, 0.46, 0.045, x + c * 0.19, 0.23, b * 1.05)]),
      ]), solidMat(color, 0, 0.5, 1), 0, z));
    place(chairs.map(([x, b]) => tube(0.15, 0.02, "y", x, 0.855, b * 0.32, 26)).concat(tube(0.12, 0.26, "y", 0, 0.97, 0, 20)), cream, 0, z);
    // sweet bread, a clay jug and cups: somebody is expecting you
    place([[-0.62, 0.1], [-0.46, -0.08], [-0.72, -0.1], [-0.56, 0.02]].map(([a, b], i) => new THREE.SphereGeometry(0.1, 16, 8, 0, 6.3, 0, 1.57).scale(1, 0.75, 1).translate(a * k, i === 3 ? 0.95 : 0.87, b)), solidMat("#d99a5b", 0, 0, 3), 0, z);
    place([tube(0.27, 0.02, "y", -0.59 * k, 0.86, 0, 26)], solidMat("#2f5a94", 0, 2), 0, z);
    place([new THREE.LatheGeometry([[0, 0], [0.1, 0], [0.15, 0.1], [0.14, 0.2], [0.07, 0.29], [0.09, 0.36], [0.07, 0.36], [0.05, 0.3], [0, 0.3]].map(([a, b]) => new THREE.Vector2(a, b)), 26).translate(0.55 * k, 0.84, 0), new THREE.TorusGeometry(0.08, 0.016, 8, 18).translate(0.55 * k + 0.16, 1.04, 0), ...chairs.map(([x, b]) => tube(0.045, 0.09, "y", x + 0.2 * k, 0.89, b * 0.3, 18))], solidMat("#b8562f", 0, 1.6), 0, z);
    ground(3.2 * k, 2.6, 0, z);
  }

  const floor = new THREE.Mesh(keep(new THREE.PlaneGeometry(130, 190)), keep(new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FLOOR_FRAG, uniforms: { ...day, uWall: { value: rooms.map((r) => new THREE.Color(r.wall)) } }, transparent: true, depthWrite: false })));
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = -65;
  floor.renderOrder = 5;
  scene.add(floor);
  const sky = new THREE.Mesh(keep(new THREE.SphereGeometry(200, 32, 24)), keep(new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: SKY_FRAG, uniforms: day, side: THREE.BackSide, depthWrite: false })));
  sky.renderOrder = -1;
  sky.frustumCulled = false;
  scene.add(sky);

  const plaza = buildPlaza({
    scene, portrait, tier, day, LIGHT, FACADE_Z, DOOR, DOOR_H, THICK, END_Z, BACK_Z, HALF, keep, build, place, box, tube, ground, solidMat,
    wallMat: (color, height) => wallMat(color, [], none(), height),
  }, street, o.welcome, o.font);

  // --- lettering painted over the doors, in the site's display face ---
  const sign = (draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, width: number, height: number, y: number, z: number) => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = Math.round((1024 * height) / width);
    draw(c.getContext("2d")!, c.width, c.height);
    const t = keep(new THREE.CanvasTexture(c));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    const m = keep(new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
    build(new THREE.PlaneGeometry(width, height), m, 0, y, z).forEach((s) => (s.renderOrder = 2));
  };
  rooms.forEach((r, k) => k > 0 &&
    sign((g, w, h) => {
      g.fillStyle = rooms[k - 1].ink;
      g.textAlign = "center";
      g.textBaseline = "middle";
      let size = h * 0.74;
      do { g.font = `800 condensed ${size}px ${o.font}`; size *= 0.95; } while (g.measureText(r.name).width > w * 0.96);
      g.fillText(r.name, w / 2, h / 2);
    }, DOOR * 2.1, DOOR * 0.38, DOOR_H + (H - DOOR_H) * 0.48, FACADE_Z - k * LEN + THICK / 2 + 0.02),
  );
  let alive = true;
  const mark = new Image();
  mark.onload = () => {
    if (!alive) return;
    const h = portrait ? 2.1 : 2.5;
    const emblem = (g: CanvasRenderingContext2D, w: number, ch: number) => {
      // the artwork has square white corners; keep only its rounded tile
      g.beginPath();
      g.roundRect(w * 0.036, ch * 0.034, w * 0.934, ch * 0.936, w * 0.19);
      g.clip();
      g.drawImage(mark, 0, 0, w, ch);
    };
    const ratio = mark.width / mark.height, small = 1.15 * street.k;
    sign(emblem, h * ratio, h, 3.02, BACK_Z + 0.03);
    if (!portrait) sign(emblem, small * ratio, small, 7.55, FACADE_Z + THICK / 2 + 0.03);
  };
  mark.src = o.logo;

  // --- pointer ---
  const ptr = new THREE.Vector2(0, 0);
  const at = { x: 0, y: 0, inside: false };
  const ray = new THREE.Raycaster();
  let spin = -1.15, spinV = 0.0016;
  let drag: { x: number; moved: number; y: number } | null = null;
  let hovered: Card | null = null, focus: Card | null = null;
  let pending: { card: Card; walk: number; until: number } | null = null;
  let focusAmt = 0, walk = o.getWalk(), focusWalk = 0;

  const locate = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    at.x = e.clientX - r.left;
    at.y = e.clientY - r.top;
    at.inside = true;
    ptr.set((at.x / r.width) * 2 - 1, -(at.y / r.height) * 2 + 1);
  };
  const pick = (): Card | null => {
    ray.setFromCamera(ptr, camera);
    const hit = ray.intersectObjects(building.children, false).find((h) => h.object.visible);
    return (hit?.object.userData.card as Card | undefined) ?? null;
  };
  const setFocus = (c: Card | null) => {
    pending = null;
    if (focus === c) return;
    focus = c;
    focusWalk = o.getWalk();
    o.onFocus(c?.data ?? null);
  };
  const onDown = (e: PointerEvent) => { locate(e); drag = { x: e.clientX, y: e.clientY, moved: 0 }; };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === "mouse" || drag) locate(e);
    if (!drag) return;
    const dx = e.clientX - drag.x;
    drag.moved += Math.abs(dx) + Math.abs(e.clientY - drag.y);
    drag.x = e.clientX;
    drag.y = e.clientY;
    if (walk < 0.6) { spinV = dx * 0.0032; spin += spinV; }
  };
  const onUp = () => {
    if (drag && drag.moved < 8) {
      const c = pick();
      if (c && walk < 0.12) { if (c.ring >= 0) o.onPickRing(c.data); }
      else setFocus(c && c !== focus && walk > ENTER * 0.8 ? c : null);
    }
    drag = null;
  };
  const onLeave = () => { at.inside = false; drag = null; };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onLeave);
  canvas.addEventListener("pointerleave", onLeave);

  // --- size ---
  let W = 1, Hh = 1;
  const resize = () => {
    W = canvas.clientWidth || 1;
    Hh = canvas.clientHeight || 1;
    renderer.setSize(W, Hh, false);
    camera.aspect = W / Hh;
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  // --- the walk ---
  const eye = new THREE.Vector3(), look = new THREE.Vector3();
  let doorway = 0, dawn = 0;
  const path = (u: number) => {
    const enter = inOut(clamp(u / ENTER, 0, 1));
    const r = clamp((u - ENTER) / PER_ROOM, 0, N + TERRACE);
    const k = Math.min(Math.floor(r), N), f = r - k, inRoom = k < N ? 1 : 0;
    const start = FACADE_Z + 2.4;
    // pause a little mid-room, move quicker through the doors
    const z = u < ENTER ? lerp(portrait ? 14.5 : 12.8, start, enter) : start - (r - inRoom * Math.sin(f * Math.PI * 2) * 0.055) * LEN;
    const turn = u < ENTER ? 0 : inRoom * Math.sin(f * Math.PI * 2); // look at what stands in the room, then at the cards
    const alt = k % 2 ? -1 : 1;
    doorway = u < ENTER ? 0 : inRoom * Math.pow(Math.abs(Math.cos(f * Math.PI)), 5);
    const yaw = turn * alt * (portrait ? 0.62 : 0.36);
    eye.set(turn * alt * (portrait ? 0.7 : 1.1), lerp(2.6, EYE, enter), z);
    // around the fountain, on the sunny side
    if (z > FACADE_Z) eye.x += (portrait ? 1.95 : 2.85) * Math.exp(-Math.pow(z / 2.9, 2)) * smooth(0, 0.5, u);
    look.set((z > FACADE_Z ? eye.x * 0.3 : eye.x) - Math.sin(yaw) * 10, lerp(2.7, 2, enter) + (k === N ? 0.25 * smooth(0, TERRACE, f) : 0), z - Math.cos(yaw) * 10);
  };

  const UP = new THREE.Vector3(0, 1, 0);
  const qFocus = new THREE.Quaternion(), vA = new THREE.Vector3(), vB = new THREE.Vector3(), vN = new THREE.Vector3(), m4 = new THREE.Matrix4();
  const p0 = new THREE.Vector3(), q0 = new THREE.Quaternion(), qSpin = new THREE.Quaternion();
  const sway = new THREE.Vector2();
  const hoverable = matchMedia("(hover: hover) and (pointer: fine)").matches;

  let raf = 0, running = true, notified = false, drawn = 0, last = performance.now(), room = -9, slow = 0;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    if (!running) { last = now; return; }
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const k = (rate: number) => 1 - Math.exp(-rate * dt);

    // scroll is the target; the body follows with a little weight
    const target = o.getWalk();
    walk = Math.abs(target - walk) > 9 ? target : lerp(walk, target, k(6.5));
    if (focus && Math.abs(target - focusWalk) > 0.12) setFocus(null);
    if (pending) {
      if (now > pending.until) pending = null;
      else if (Math.abs(target - pending.walk) < 0.03 && Math.abs(target - walk) < 0.06) setFocus(pending.card);
    }

    path(walk);
    setHour(clamp(walk / (ENTER + (N + TERRACE) * PER_ROOM), 0, 1));
    // the first seconds: the sun comes up behind the house
    if (notified && dawn < 1) dawn = walk > 0.3 ? 1 : Math.min(1, dawn + dt / 3.2);
    const risen = dawn * dawn * (3 - 2 * dawn);
    day.uSun.value.y *= lerp(0.45, 1, risen);
    day.uExpo.value = lerp(0.5, 1, risen);
    day.uTime.value = now / 1000;
    sway.x = lerp(sway.x, at.inside ? ptr.x : 0, k(3));
    sway.y = lerp(sway.y, at.inside ? ptr.y : 0, k(3));
    camera.position.copy(eye);
    // the lens opens as you pass through a door and tightens on what stands in the room; standing still, you still breathe
    const fov = lens + (doorway * 7 - 1.5 * smooth(ENTER * 0.7, ENTER, walk)) * (1 - focusAmt);
    if (Math.abs(fov - camera.fov) > 0.01) camera.fov = fov;
    camera.position.x += Math.sin(now / 2900) * 0.03;
    camera.position.y += Math.sin(now / 2100) * 0.018;
    camera.lookAt(look);
    const loose = 1 - focusAmt * 0.75;
    camera.rotateY(-sway.x * 0.05 * loose);
    camera.rotateX(sway.y * 0.03 * loose);

    focusAmt = lerp(focusAmt, focus ? 1 : 0, k(focus ? 3.4 : 4.2));
    if (focus) {
      const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const d = Math.max(focus.half.y / (t * (portrait ? 0.4 : 0.66)), focus.half.x / (t * camera.aspect * (portrait ? 0.7 : 0.42)));
      vA.set(0, 0, 1).applyQuaternion(focus.quat).multiplyScalar(d).add(focus.pos);
      vB.lerp(vA, focusAmt < 0.02 ? 1 : k(5));
      m4.lookAt(vB, vA.copy(focus.pos).setY(vB.y), UP);
      qFocus.slerp(q0.setFromRotationMatrix(m4), focusAmt < 0.02 ? 1 : k(5));
    }
    const e = focusAmt * focusAmt * (3 - 2 * focusAmt);
    if (focusAmt > 0.001) { camera.position.lerp(vB, e); camera.quaternion.slerp(qFocus, e); }
    // the ring sits beside the headline on a wide screen and above it on a phone; a card you step up to makes room for its words
    const off = 1 - smooth(0.05, 0.75, walk / ENTER);
    camera.setViewOffset(W, Hh, portrait ? 0 : W * (-0.24 * off + 0.2 * e), portrait ? Hh * ((Hh < 740 ? 0.3 : 0.235) * off + 0.2 * e) : 0, W, Hh);
    camera.updateMatrixWorld();

    // the ring opens and its cards fly ahead through the doors, farthest rooms first
    if (!drag) { spinV += (0.0016 - spinV) * k(1.6); spin += spinV * (dt * 60); }
    for (const c of cards) {
      const u = c.mesh.material.uniforms, home = c.data.room;
      let t = 1;
      c.up.value[c.slot] = 1;
      if (c.ring >= 0) {
        // quick enough that every card is through the door before the camera reaches where the ring stood
        const wait = 0.04 + (1 - home / (N - 1)) * 0.2 + (c.ring % 3) * 0.03;
        t = clamp((walk - wait) / 0.78, 0, 1);
        const a = spin + (c.ring / RING_N) * Math.PI * 2;
        if (t < 1) {
          p0.set(Math.sin(a) * RING_R, RING_Y + (portrait ? 0.2 : 0) + Math.sin(c.ring * 2.3) * 0.2, Math.cos(a) * RING_R);
          q0.setFromAxisAngle(UP, a);
          const f = inOut(t), n = 1 - f, c1 = FACADE_Z + 7, c2 = c.pos.z + 7;
          c.up.value[c.slot] = smooth(0.82, 1, f);
          c.mesh.position.set(
            n * n * n * p0.x + f * f * f * c.pos.x,
            n * n * n * p0.y + 3 * n * n * f * 2.9 + 3 * n * f * f * 2.4 + f * f * f * c.pos.y,
            n * n * n * p0.z + 3 * n * n * f * c1 + 3 * n * f * f * c2 + f * f * f * c.pos.z,
          );
          c.mesh.quaternion.copy(q0).slerp(c.quat, smooth(0.15, 0.95, f)).multiply(qSpin.setFromAxisAngle(UP, Math.sin(f * Math.PI) * (c.ring % 2 ? 0.7 : -0.7)));
          const place_ = ((Math.PI * 2 * RING_R) / RING_N) * (portrait ? 0.74 : 0.8);
          c.mesh.scale.setScalar(lerp(place_ / (c.half.x * 2), 1, f));
          u.uBend.value = (1 - smooth(0, 0.5, f)) / RING_R;
        } else {
          c.mesh.position.copy(c.pos);
          c.mesh.quaternion.copy(c.quat);
          c.mesh.scale.setScalar(1);
          u.uBend.value = 0;
        }
      }
      const here = (FACADE_Z - camera.position.z) / LEN;
      const near = home > here - 1.6 && home < here + 2.6, flying = c.ring >= 0 && walk < ENTER;
      // hung cards are never seen from behind (you can be behind one after stepping back through its wall)
      const behind = !flying && vA.copy(camera.position).sub(c.pos).dot(vN.set(0, 0, 1).applyQuaternion(c.quat)) < 0;
      c.mesh.visible = c.twin.visible = (near || flying) && !behind;
      c.lift = lerp(c.lift, c === hovered || c === focus ? 1 : 0, k(8));
      u.uLift.value = c === focus ? c.lift : c.lift - 5.5 * focusAmt; // the others step back into shade
      if (t >= 1) c.mesh.position.copy(c.pos).add(vA.set(0, 0, c === focus ? 0 : c.lift * 0.09).applyQuaternion(c.quat));
      c.twin.position.copy(c.mesh.position);
      c.twin.quaternion.copy(c.mesh.quaternion);
      c.twin.scale.copy(c.mesh.scale);
    }

    // the paper comes under the door as you reach it; the patrol car's lights breathe slowly
    const slide = smooth(ENTER - 0.25, ENTER + 0.3, walk);
    warrant.forEach((m) => (m.position.x = -HALF - 0.42 + slide * 1.25));
    pulse?.(now);

    const canHover = at.inside && !drag && hoverable && (walk < 0.12 || walk > ENTER * 0.8);
    const h = canHover ? pick() : null;
    const hp = h && h !== focus && (walk > 0.12 || h.ring >= 0) ? h : null;
    if (hp !== hovered || hp) {
      hovered = hp;
      canvas.style.cursor = hp ? "pointer" : walk < 0.4 ? "grab" : "";
      o.onHover(!!hp, at.x, at.y);
    }

    const at_ = walk < 0.3 ? -2 : walk < ENTER * 0.9 ? -1 : walk > ENTER + (N + 0.06) * PER_ROOM ? N : clamp(Math.floor((walk - ENTER) / PER_ROOM + 0.1), 0, N - 1);
    if (at_ !== room) { room = at_; o.onRoom(room); }

    plaza.tick(now, camera.position.z, (Hh * dpr) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))));
    renderer.render(scene, camera);

    if (!notified && ++drawn > 20) { notified = true; o.onReady(); }
    // if the machine can't keep up, give up pixels before smoothness
    if (notified) {
      slow = lerp(slow, dt > 0.024 ? 1 : 0, 0.02);
      if (slow > 0.6 && dpr > 1) { dpr = Math.max(1, dpr - 0.25); renderer.setPixelRatio(dpr); renderer.setSize(W, Hh, false); slow = 0; }
    }
  };
  raf = requestAnimationFrame(loop);
  canvas.addEventListener("webglcontextlost", o.onLost);

  let seen = true;
  const sync = () => (running = seen && !document.hidden);
  const io = new IntersectionObserver(([x]) => { seen = x.isIntersecting; sync(); });
  io.observe(canvas);
  document.addEventListener("visibilitychange", sync);

  const find = (r: number, n: number) => cards.find((c) => c.data.room === r && c.data.n === n) ?? null;
  return {
    step: (d) => {
      if (!focus) return;
      const { room: r, n } = focus.data, count = rooms[r].cards.length;
      setFocus(find(r, ((n - 1 + d + count) % count) + 1));
    },
    open: (r, n) => setFocus(find(r, n)),
    openAt: (r, n, w) => { const card = find(r, n); if (card) pending = { card, walk: w, until: performance.now() + 6000 }; },
    release: () => setFocus(null),
    dispose: () => {
      alive = false;
      cancelAnimationFrame(raf);
      canvas.removeEventListener("webglcontextlost", o.onLost);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", sync);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onLeave);
      canvas.removeEventListener("pointerleave", onLeave);
      trash.forEach((t) => t.dispose());
      renderer.dispose();
    },
  };
}
