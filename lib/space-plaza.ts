// The square in front of the house, and what grows and hangs around it. Everything is made here from shapes and
// small drawn textures: nothing is downloaded. Used by lib/space-scene.ts, which owns the light (LIGHT) and the walk.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

type U = Record<string, THREE.IUniform>;
type Ctx = {
  scene: THREE.Scene;
  portrait: boolean;
  /** 1 phone, 2 laptop, 3 desktop */
  tier: number;
  day: U;
  LIGHT: string;
  FACADE_Z: number;
  DOOR: number;
  DOOR_H: number;
  THICK: number;
  END_Z: number;
  BACK_Z: number;
  HALF: number;
  keep: <T extends { dispose: () => void }>(x: T) => T;
  build: (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, ry?: number) => readonly [THREE.Mesh, THREE.Mesh];
  place: (parts: THREE.BufferGeometry[], m: THREE.Material, x: number, z: number) => readonly [THREE.Mesh, THREE.Mesh];
  box: (w: number, h: number, d: number, x: number, y: number, z: number, rx?: number) => THREE.BufferGeometry;
  tube: (r: number, len: number, axis: "x" | "y" | "z", x: number, y: number, z: number, seg?: number) => THREE.BufferGeometry;
  ground: (w: number, d: number, x: number, z: number) => void;
  wallMat: (color: string, height: number) => THREE.Material;
  solidMat: (color: string, glow?: number, gloss?: number, kind?: number) => THREE.ShaderMaterial;
};

const S = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** The outline of the buildings along the square, once for the shapes and once for the shader that casts their shadow. */
export function skyline(portrait: boolean, HALF: number, DOOR: number) {
  const HOUSE = portrait ? HALF + 0.3 : HALF + 0.8, k = HOUSE / 6.2, TOWER = portrait ? 2 : 2.8;
  const towerX = -HOUSE - TOWER / 2, naveX = -HOUSE - TOWER - 4.4;
  const top = (x: number) => {
    const a = Math.abs(x) / k;
    if (a <= 6.2) return 6.2 + 0.9 * (1 - S(3, 3.7, a)) + 1.6 * (1 - S(1.3, 2.1, a));
    if (x > 0) return x < HOUSE + 7 ? 5.4 : 7.2;
    if (x > -HOUSE - TOWER) return 9.4;
    return Math.abs(x - naveX) < 4.4 ? 6.4 + 1.7 * (1 - S(1, 3.6, Math.abs(x - naveX))) : 5.2;
  };
  const f = (n: number) => n.toFixed(3);
  const glsl = `float roofline(float x){
    float a = abs(x) / ${f(k)};
    if (a <= 6.2) return 6.2 + .9 * (1. - smoothstep(3., 3.7, a)) + 1.6 * (1. - smoothstep(1.3, 2.1, a));
    if (x > 0.) return x < ${f(HOUSE + 7)} ? 5.4 : 7.2;
    if (x > ${f(-HOUSE - TOWER)}) return 9.4;
    float b = abs(x - ${f(naveX)});
    return b < 4.4 ? 6.4 + 1.7 * (1. - smoothstep(1., 3.6, b)) : 5.2; }`;
  // where the lamps hang: beside the door, on their posts, and the glow of the church door
  const lamps: [number, number, number][] = [
    [-DOOR - 0.75, 4.35, -8.35], [DOOR + 0.75, 4.35, -8.35],
    ...(portrait ? [[-3.3, 3.5, -4.6], [3.3, 3.5, -4.6]] : [[-5.4, 3.7, -3.4], [5.6, 3.7, -4.6]]) as [number, number, number][],
  ];
  return { HOUSE, TOWER, k, towerX, naveX, top, glsl, lamps };
}

/** A repeatable stand-in for Math.random, so the square looks the same on every visit. */
const dice = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

export function buildPlaza(c: Ctx, sky: ReturnType<typeof skyline>, welcome: string[], font: string) {
  const { portrait, tier, day, LIGHT, FACADE_Z, DOOR, DOOR_H, THICK, BACK_Z, HALF, keep, build, place, box, tube, ground, wallMat, solidMat } = c;
  const { HOUSE, TOWER, towerX, naveX } = sky;
  const FRONT = FACADE_Z + THICK / 2;
  const plaza = new THREE.Group(), always = new THREE.Group(); // neither is a target for the pointer
  c.scene.add(plaza, always);
  const px = { value: 900 }; // screen pixels per metre at one metre away
  const rnd = dice(77);
  const v2 = (x: number, y: number) => new THREE.Vector2(x, y);

  const stone = solidMat("#d9b08c", 0, 0, 3), white = wallMat("#f1dfc6", 7), wood = solidMat("#7a4526", 0, 0.7, 1), iron = solidMat("#232633", 0, 2);

  // ---------- shapes ----------
  const arch = (w: number, h: number) => { // a door or window with a round head, standing on y = 0
    const s = new THREE.Shape([v2(-w / 2, 0), v2(w / 2, 0), v2(w / 2, h - w / 2)]);
    s.absarc(0, h - w / 2, w / 2, 0, Math.PI, false);
    s.lineTo(-w / 2, 0);
    return s;
  };
  const archRing = (w: number, h: number, t: number, depth: number) => {
    const s = arch(w + t * 2, h + t);
    s.holes.push(new THREE.Path(arch(w, h).getPoints(14)));
    return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 16 });
  };
  const front = (x0: number, x1: number, m: THREE.Material, z: number, door = 0) => {
    const pts: THREE.Vector2[] = [v2(x0, 0)];
    const n = 90;
    for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; pts.push(v2(x, sky.top(Math.min(x1 - 0.001, Math.max(x0 + 0.001, x))))); }
    pts.push(v2(x1, 0));
    if (door) pts.push(v2(door, 0), v2(door, DOOR_H), v2(-door, DOOR_H), v2(-door, 0));
    build(new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: THICK, bevelEnabled: false }), m, 0, 0, z - THICK / 2);
    // a stone coping follows the same line
    const line = pts.slice(1, n + 2), rim = [...line.map((p) => v2(p.x, p.y + 0.16)), ...line.reverse().map((p) => v2(p.x, p.y - 0.02))];
    build(new THREE.ExtrudeGeometry(new THREE.Shape(rim), { depth: THICK + 0.16, bevelEnabled: false }), stone, 0, 0, z - THICK / 2 - 0.08);
  };

  // ---------- the house: a gable, an open door, lit windows ----------
  front(-HOUSE, HOUSE, wallMat("#c9714a", 7), FACADE_Z, DOOR);
  place([
    ...[-1, 1].flatMap((s) => [box(0.42, DOOR_H, 0.24, s * (DOOR + 0.2), DOOR_H / 2, 0.08), box(0.58, 0.34, 0.34, s * (DOOR + 0.2), 0.17, 0.1), box(0.56, 0.2, 0.34, s * (DOOR + 0.2), DOOR_H - 0.02, 0.1)]),
    box(DOOR * 2 + 0.9, 0.2, 0.3, 0, DOOR_H + 0.14, 0.1),
    archRing(DOOR * 2, DOOR + 0.02, 0.3, 0.16).translate(0, DOOR_H + 0.22, 0),
    box(0.36, 0.5, 0.3, 0, DOOR_H + DOOR + 0.4, 0.14),
  ], stone, 0, FRONT);
  // both leaves stand open
  for (const s of [-1, 1]) {
    const w = DOOR * 0.94;
    const leaf = mergeGeometries([
      box(w, DOOR_H - 0.1, 0.09, (s * w) / 2, DOOR_H / 2, 0),
      ...[0.2, 0.5, 0.8].flatMap((y) => [0.27, 0.73].map((x) => box(w * 0.36, DOOR_H * 0.22, 0.05, s * w * x, DOOR_H * y, 0.06))),
    ].map((g) => (g.index ? g.toNonIndexed() : g)));
    build(leaf, wood, s * (DOOR + 0.02), 0, FRONT + 0.16, -s * 0.42);
  }
  // the welcome over the door
  {
    const el = document.createElement("canvas");
    el.width = 1024; el.height = 512;
    const g = el.getContext("2d")!;
    g.translate(512, 512);
    g.fillStyle = "#fdf1dc"; g.beginPath(); g.arc(0, 0, 512, Math.PI, 0); g.fill();
    // a painted sunrise behind the words
    for (let i = 0; i < 24; i++) { if (i % 2) continue; g.fillStyle = "#f6d9a8"; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 512, Math.PI + (i / 24) * Math.PI, Math.PI + ((i + 1) / 24) * Math.PI); g.fill(); }
    g.fillStyle = "#1f2c44"; g.textAlign = "center"; g.textBaseline = "alphabetic";
    let size = 190;
    do { size -= 4; g.font = `800 condensed ${size}px ${font}`; } while (g.measureText(welcome[1]).width > 800 || g.measureText(welcome[0]).width > 620);
    g.fillText(welcome[0], 0, -70 - size * 0.98); g.fillText(welcome[1], 0, -70);
    const t = keep(new THREE.CanvasTexture(el));
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const m = keep(new THREE.ShaderMaterial({
      transparent: true, uniforms: { ...day, uMap: { value: t } },
      vertexShader: `varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `varying vec2 vUv; varying vec3 vW; uniform sampler2D uMap; ${LIGHT}
        void main(){ vec4 t = texture2D(uMap, vUv); if (t.a < .5) discard; vec3 w = vec3(vW.x, abs(vW.y), vW.z);
          gl_FragColor = vec4(grade(haze(t.rgb * (uAmb + vec3(1., .8, .56) * uLamp * .75 + .12), w)), 1.);
          #include <colorspace_fragment>
        }`,
    }));
    build(new THREE.PlaneGeometry(DOOR * 2, DOOR), m, 0, DOOR_H + 0.24 + DOOR / 2, FRONT + 0.02);
  }
  // painted tiles along the foot of the wall
  const tiles = solidMat("#fbf0dc", 0, 2.4, 4);
  for (const s of [-1, 1]) {
    const a = DOOR + 0.46, w = HOUSE - a;
    place([box(w, 1.02, 0.06, 0, 0.51, 0)], tiles, s * (a + w / 2), FRONT + 0.02);
    place([box(w, 0.09, 0.14, 0, 1.06, 0)], stone, s * (a + w / 2), FRONT + 0.03);
  }

  // Windows with a room behind the pane: the room shifts as you walk past.
  const windowMat = (w: number, h: number, glass = 0) => keep(new THREE.ShaderMaterial({
    uniforms: { ...day, uSize: { value: v2(w, h) }, uGlass: { value: glass } },
    vertexShader: `varying vec2 vP; varying vec3 vW; varying vec3 vC; void main(){ vP = position.xy; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vC = (modelMatrix * vec4(0., 0., 0., 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec2 vP; varying vec3 vW; varying vec3 vC; uniform vec2 uSize; uniform float uGlass; ${LIGHT}
      void main(){
        float r = uSize.x * .5, y = vP.y + uSize.y * .5;
        if (y > uSize.y - r && length(vec2(vP.x, y - uSize.y + r)) > r) discard;
        vec3 v = normalize(vW - vec3(cameraPosition.x, cameraPosition.y * (vW.y < 0. ? -1. : 1.), cameraPosition.z));
        vec3 c;
        if (uGlass > .5) {
          // coloured glass: a rosette of petals in lead
          vec2 q = vP / r; q.y -= (uSize.y - 2. * r) / r * .5;
          float a = atan(q.y, q.x), d = length(q), p = floor((a / 6.2832 + .5) * 12.), ring = floor(d * 3.2);
          float id = hash(vec2(p, ring)), lead = smoothstep(.0, .09, abs(fract((a / 6.2832 + .5) * 12.) - .5) * -1. + .5) * smoothstep(.0, .1, .5 - abs(fract(d * 3.2) - .5));
          c = id < .25 ? vec3(.95, .55, .16) : id < .5 ? vec3(.78, .16, .22) : id < .75 ? vec3(.2, .36, .72) : vec3(.98, .8, .42);
          c *= mix(.12, 1., lead) * (.35 + 1.1 * uLamp);
        } else {
          vec3 half_ = vec3(r * 2.4, uSize.y * .72, 1.7), p = vec3(vP.x, vP.y, 0.);
          vec3 t = (sign(v) * half_ - p) / v; t.z = -half_.z / min(v.z, -.001) * 1.; t.z = half_.z / max(-v.z, .001);
          float m = min(min(t.x, t.y), t.z); vec3 at = p + v * m;
          vec3 wall = m == t.z ? vec3(.98, .66, .34) : m == t.x ? vec3(.86, .48, .24) : (v.y < 0. ? vec3(.42, .22, .12) : vec3(.9, .6, .36));
          // a picture on the back wall and a lamp on the table
          if (m == t.z) wall = mix(wall, vec3(.2, .3, .5), step(abs(at.x + .25), .3) * step(abs(at.y - .15), .22));
          c = wall * (.45 + 1.5 * exp(-2.2 * length(at - vec3(.35, -.1, -1.1)))) * (.22 + .95 * uLamp);
          c += vec3(1., .8, .5) * smoothstep(.16, .1, length(p.xy + v.xy * (1.1 / max(-v.z, .1)) - vec3(.35, -.05, 0.).xy)) * uLamp;
          // thin curtains, drawn back
          float cur = smoothstep(r * .55, r * .95, abs(vP.x)); c = mix(c, vec3(1., .86, .66) * (.3 + .7 * uLamp) * (.8 + .2 * sin(vP.x * 70.)), cur * .75);
        }
        float bars = min(smoothstep(.018, .03, abs(vP.x)), smoothstep(.018, .03, abs(fract(y / .62) - .5) * .62));
        if (uGlass < .5) c *= mix(.12, 1., bars);
        float f = pow(1. - max(-v.z, 0.), 4.);
        c = mix(c, skyAt(vec3(v.x, abs(v.y), -v.z)), clamp(f * .7 + .03, 0., .7));
        gl_FragColor = vec4(grade(haze(c, vec3(vW.x, abs(vW.y), vW.z))), 1.);
        #include <colorspace_fragment>
      }`,
  }));
  const win = (x: number, y: number, w: number, h: number, z = FRONT, glass = 0) => {
    build(new THREE.PlaneGeometry(w, h), windowMat(w, h, glass), x, y + h / 2, z + 0.02);
    build(archRing(w, h, 0.14, 0.12), stone, x, y, z);
    if (!glass) place([box(w + 0.5, 0.12, 0.34, 0, y - 0.04, 0.12)], stone, x, z);
  };
  const wx = (DOOR + 0.5 + HOUSE) / 2 + (portrait ? 0.15 : 0.55), ww = portrait ? 0.85 : 1.25;
  win(-wx, 1.5, ww, 2.3);
  win(wx, 1.5, ww, 2.3);

  // ---------- the church next door ----------
  front(-HOUSE - TOWER - 14, -HOUSE - TOWER, white, FACADE_Z);
  if (!portrait) {
    win(naveX, 4.35, 1.7, 1.7, FRONT, 1);
    place([archRing(1.9, 3.1, 0.3, 0.2)], stone, naveX, FRONT);
    place([box(0.93, 2.2, 0.08, -0.48, 1.1, 0), box(0.93, 2.2, 0.08, 0.48, 1.1, 0)], wood, naveX, FRONT + 0.05);
    build(new THREE.PlaneGeometry(1.9, 0.95), windowMat(1.9, 1.9, 1), naveX, 2.62, FRONT + 0.04);
  }
  const bells: { m: readonly [THREE.Mesh, THREE.Mesh]; seed: number }[] = [];
  {
    const T = TOWER, z = FACADE_Z - T / 2 + THICK / 2 + 0.25, base = 6.5, bel = 2.3;
    build(new THREE.BoxGeometry(T, base, T), white, towerX, base / 2, z);
    win(towerX, 3.5, T * 0.26, 1.5, z + T / 2);
    const side = () => { const s = new THREE.Shape([v2(-T * 0.46, 0), v2(T * 0.46, 0), v2(T * 0.46, bel), v2(-T * 0.46, bel)]); s.holes.push(new THREE.Path(arch(T * 0.42, bel * 0.8).getPoints(14)).setFromPoints(arch(T * 0.42, bel * 0.8).getPoints(14).map((p) => v2(p.x, p.y + 0.16)))); return new THREE.ExtrudeGeometry(s, { depth: 0.26, bevelEnabled: false }); };
    const o = T * 0.46;
    build(side(), white, towerX, base, z + o - 0.26);
    build(side(), white, towerX, base, z - o);
    build(side(), white, towerX - o, base, z, Math.PI / 2);
    build(side(), white, towerX + o - 0.26, base, z, Math.PI / 2);
    place([box(T + 0.3, 0.22, T + 0.3, 0, base, 0), box(T + 0.24, 0.2, T + 0.24, 0, base + bel + 0.08, 0), box(T * 0.8, 0.16, T * 0.8, 0, base + bel + 0.24, 0),
      ...[-1, 1].flatMap((a) => [-1, 1].map((b) => new THREE.ConeGeometry(0.13, 0.5, 4).translate(a * T * 0.46, base + bel + 0.42, b * T * 0.46)))], stone, towerX, z);
    // a tiled dome, a lantern, a plain cross
    build(new THREE.LatheGeometry([v2(T * 0.36, 0), v2(T * 0.37, 0.12), v2(T * 0.34, 0.4), v2(T * 0.26, 0.68), v2(T * 0.14, 0.88), v2(0.001, 0.96)], 28), solidMat("#2f5a94", 0, 2.6, 4), towerX, base + bel + 0.32, z);
    const y = base + bel + 1.24;
    place([tube(0.1, 0.2, "y", 0, y + 0.06, 0, 12), box(0.07, 0.78, 0.07, 0, y + 0.52, 0), box(0.44, 0.07, 0.07, 0, y + 0.62, 0)], solidMat("#e0b45c", 0.1, 5), towerX, z);
    const bell = () => new THREE.LatheGeometry([v2(0.001, 0), v2(0.12, -0.02), v2(0.2, -0.14), v2(0.24, -0.42), v2(0.3, -0.62), v2(0.38, -0.72), v2(0.35, -0.73), v2(0.001, -0.6)], 24).scale(T / 2.8, T / 2.8, T / 2.8);
    bells.push({ m: build(bell(), solidMat("#b98238", 0, 5), towerX, base + bel * 0.8, z + o - 0.5), seed: 0 });
    place([box(T * 0.6, 0.12, 0.12, 0, base + bel * 0.82, o - 0.5)], wood, towerX, z);
  }

  // ---------- the neighbours on the other side ----------
  front(HOUSE, HOUSE + 7, wallMat("#3b5f9a", 6), FACADE_Z);
  front(HOUSE + 7, HOUSE + 26, wallMat("#d79a35", 7), FACADE_Z);
  win(HOUSE + 1.8, 1.5, 1.1, 2.2);
  win(HOUSE + 5, 1.5, 1.1, 2.2);

  // ---------- the fountain ----------
  const fk = portrait ? 0.68 : 1;
  const lathe = (pts: [number, number][], seg = 48) => new THREE.LatheGeometry(pts.map(([a, b]) => v2(a * fk, b * fk)), seg);
  place([
    lathe([[1.35, 0], [1.92, 0], [1.95, 0.08], [1.82, 0.14], [1.78, 0.42], [1.94, 0.5], [1.94, 0.6], [1.66, 0.6], [1.62, 0.52], [1.62, 0.2]], 8).rotateY(Math.PI / 8),
    lathe([[0.4, 0], [0.4, 0.3], [0.2, 0.44], [0.15, 0.7], [0.22, 0.92], [0.5, 1.06], [0.82, 1.2], [0.84, 1.27], [0.76, 1.27], [0.6, 1.17], [0.1, 1.12]]),
    lathe([[0.12, 1.1], [0.09, 1.4], [0.17, 1.52], [0.05, 1.62], [0.001, 1.64]], 20),
  ], stone, 0, 0);
  const water = keep(new THREE.ShaderMaterial({
    uniforms: { ...day, uR: { value: 1.65 * fk } },
    vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 vW; uniform float uR; ${LIGHT}
      float wave(vec2 p){ float r = length(p); return sin(r * 22. - uTime * 4.) * .22 * exp(-r * .8) + noise(p * 5. + uTime * .5) + noise(p * 11. - uTime * .6) * .35; }
      void main(){
        vec2 p = vW.xz; float e = .02, h = wave(p);
        vec3 n = normalize(vec3(h - wave(p + vec2(e, 0.)), .95, h - wave(p + vec2(0., e))));
        vec3 v = normalize(vW - cameraPosition), r = reflect(v, n); r.y = abs(r.y);
        float f = .05 + .95 * pow(1. - max(dot(-v, n), 0.), 4.);
        // bright threads of light on the bed
        float ca = pow(1. - abs(noise(p * 6. + uTime * .35) - noise(p * 6. - uTime * .3 + 9.)), 9.);
        vec3 bed = vec3(.10, .24, .30) * (uAmb * 1.4) + (uSunC * .16 + vec3(1., .7, .4) * uLamp * .14) * ca;
        vec3 c = mix(bed, skyAt(r), f) + uSunC * pow(max(dot(r, normalize(uSun)), 0.), 90.) * 1.4;
        c = mix(c, vec3(1., .94, .86) * uAmb * 1.6, smoothstep(uR - .1, uR, length(p)) * .4);
        gl_FragColor = vec4(grade(c), 1.);
        #include <colorspace_fragment>
      }`,
  }));
  for (const [r, y] of [[1.7, 0.5], [0.74, 1.24]]) {
    const m = new THREE.Mesh(keep(new THREE.CircleGeometry(r * fk, 40)), water);
    m.rotation.x = -Math.PI / 2; m.position.y = y * fk; plaza.add(m);
  }
  ground(4.4 * fk, 4.4 * fk, 0, 0);

  /** Small bright specks whose whole path is worked out on the graphics card. */
  const specks = (n: number, vert: string, frag: string) => {
    const g = keep(new THREE.BufferGeometry()), a = new Float32Array(n * 3), s = new Float32Array(n * 3).map(() => rnd());
    g.setAttribute("position", new THREE.BufferAttribute(a, 3));
    g.setAttribute("aS", new THREE.BufferAttribute(s, 3));
    const p = new THREE.Points(g, keep(new THREE.ShaderMaterial({ uniforms: { ...day, uPx: px }, vertexShader: `attribute vec3 aS; uniform float uPx; varying float vA; varying vec3 vCol; ${LIGHT}\nvoid main(){ ${vert} }`, fragmentShader: `varying float vA; varying vec3 vCol; void main(){ float d = length(gl_PointCoord - .5) * 2.; ${frag}\n#include <colorspace_fragment>\n}`, transparent: true, depthWrite: false })));
    p.frustumCulled = false; p.renderOrder = 8;
    return p;
  };
  
  // water leaves the upper bowl in thin falls; a little jumps from the top
  plaza.add(specks(tier === 1 ? 260 : 620, `
      float t = fract(uTime * (1.15 + aS.y * .25) + aS.x), a = floor(aS.z * 12.) / 12. * 6.2832 + (aS.y - .5) * .1; vec3 w;
      if (aS.x > .16) { float r = .8 + .34 * t; w = vec3(cos(a) * r, 1.24 - .78 * t * t, sin(a) * r); }
      else { float r = .42 * t; w = vec3(cos(a) * r, 1.62 + 1.5 * t - 2. * t * t, sin(a) * r); }
      w *= ${fk.toFixed(2)};
      vCol = grade(uAmb * 1.25 + uSunC * .3 + vec3(1., .75, .5) * uLamp * .22); vA = .75 * (1. - t * .4);
      vec4 v = viewMatrix * vec4(w, 1.); gl_Position = projectionMatrix * v; gl_PointSize = max(1.5, uPx * (.018 + .02 * aS.y) / -v.z);`,
    `gl_FragColor = vec4(vCol, vA * smoothstep(1., .3, d));`));

  // ---------- benches, lamps, pots ----------
  const bench = (x: number, z: number, ry: number) => {
    const seat = mergeGeometries([0, 1, 2].map((i) => box(1.7, 0.045, 0.12, 0, 0.46, -0.16 + i * 0.15)).concat([0, 1, 2].map((i) => box(1.7, 0.11, 0.035, 0, 0.62 + i * 0.15, -0.27 - i * 0.03))).map((g) => (g.index ? g.toNonIndexed() : g)));
    const legs = mergeGeometries([-0.72, 0.72].flatMap((a) => [box(0.05, 0.46, 0.05, a, 0.23, 0.16), box(0.05, 1, 0.05, a, 0.5, -0.3), box(0.05, 0.05, 0.5, a, 0.68, -0.05), box(0.05, 0.05, 0.46, a, 0.42, -0.06)]).map((g) => (g.index ? g.toNonIndexed() : g)));
    build(seat, solidMat("#9a5a33", 0, 0.8, 2), x, 0, z, ry);
    build(legs, iron, x, 0, z, ry);
    ground(1.7, 1.2, x, z);
  };
  const br = portrait ? 2.9 : 4.9;
  for (const a of portrait ? [2.5, 3.8] : [2.45, 3.85, 0.62]) bench(Math.cos(a) * br, Math.sin(a) * br, -a - Math.PI / 2);

  const glass = solidMat("#ffd592", 0.85);
  const lantern = (y: number) => [box(0.26, 0.05, 0.26, 0, y + 0.24, 0), new THREE.ConeGeometry(0.2, 0.2, 4).rotateY(Math.PI / 4).translate(0, y + 0.36, 0), box(0.22, 0.04, 0.22, 0, y - 0.24, 0), ...[-1, 1].flatMap((a) => [-1, 1].map((b) => box(0.025, 0.46, 0.025, a * 0.1, y, b * 0.1)))];
  sky.lamps.forEach(([x, y, z], i) => {
    place([...lantern(y), ...(i < 2 ? [box(0.05, 0.05, 0.42, 0, y + 0.5, -0.2)] : [tube(0.05, y - 0.6, "y", 0, (y - 0.6) / 2 + 0.35, 0, 14), tube(0.11, 0.5, "y", 0, 0.25, 0, 14), tube(0.17, 0.1, "y", 0, 0.05, 0, 14), box(0.46, 0.05, 0.05, 0, y - 0.34, 0)])], iron, x, z);
    place([box(0.15, 0.4, 0.15, 0, y, 0)], glass, x, z);
    if (i > 1) ground(0.5, 0.5, x, z);
  });

  const pots: [number, number, number][] = [[-wx, FRONT + 0.75, 1], [wx, FRONT + 0.75, 1], [-DOOR - 0.95, FRONT + 1.75, 1.15], [DOOR + 0.95, FRONT + 1.75, 1.15]];
  const terrace: [number, number, number][] = [[-(portrait ? 2.6 : 4.2), BACK_Z + 1.1, 1.5], [portrait ? 2.6 : 4.2, BACK_Z + 1.1, 1.5]];
  [...pots, ...terrace].forEach(([x, z, s], i) => {
    build(new THREE.LatheGeometry([v2(0, 0), v2(0.2, 0), v2(0.31, 0.36), v2(0.36, 0.4), v2(0.35, 0.48), v2(0.29, 0.48), v2(0.27, 0.42), v2(0, 0.42)].map((p) => p.multiplyScalar(s)), 28), solidMat(i % 2 ? "#b8562f" : "#2f5a94", 0, 1.4, i % 2 ? 3 : 0), x, 0, z);
    ground(0.8 * s, 0.8 * s, x, z);
  });

  // ---------- leaves and flowers: small cut-out sprays, many copies, moved by the wind ----------
  const spray = (draw: (g: CanvasRenderingContext2D, r: () => number) => void) => {
    const el = document.createElement("canvas"); el.width = el.height = 256;
    const g = el.getContext("2d")!; draw(g, dice(9));
    const t = keep(new THREE.CanvasTexture(el)); t.anisotropy = 4; return t;
  };
  const leaves = spray((g, r) => { for (let i = 0; i < 34; i++) { const a = r() * 6.28, d = 20 + r() * 84, s = 0.7 + r() * 0.5, l = 90 + r() * 165; g.save(); g.translate(128 + Math.cos(a) * d, 128 + Math.sin(a) * d); g.rotate(a + (r() - 0.5)); g.fillStyle = `rgb(${l},${l},${l})`; g.beginPath(); g.ellipse(0, 0, 21 * s, 8.5 * s, 0, 0, 6.28); g.fill(); g.restore(); } });
  const petals = spray((g, r) => { for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = r() * 98, s = 9 + r() * 7, l = 140 + r() * 115; g.save(); g.translate(128 + Math.cos(a) * d, 128 + Math.sin(a) * d); g.fillStyle = `rgb(${l},${l},${l})`; for (let p = 0; p < 3; p++) { g.rotate(2.094); g.beginPath(); g.ellipse(s * 0.75, 0, s, s * 0.72, 0, 0, 6.28); g.fill(); } g.fillStyle = "#fff"; g.beginPath(); g.arc(0, 0, 2.6, 0, 6.28); g.fill(); g.restore(); } });
  type Leaf = { p: THREE.Vector3; out: THREE.Vector3; s: number; c: THREE.Color; flat?: boolean; up?: boolean };
  const foliage = (list: Leaf[], map: THREE.Texture, group: THREE.Group, wind = 1) => {
    if (!list.length) return;
    const g = keep(new THREE.PlaneGeometry(1, 1)) as THREE.PlaneGeometry;
    const out = new Float32Array(list.length * 4), col = new Float32Array(list.length * 3);
    const m = new THREE.InstancedMesh(g, keep(new THREE.ShaderMaterial({
      side: THREE.DoubleSide, uniforms: { ...day, uMap: { value: map }, uWind: { value: wind } },
      vertexShader: `attribute vec4 aOut; attribute vec3 aCol; varying vec2 vUv; varying vec3 vW, vO, vC; uniform float uTime, uWind;
        void main(){ vUv = uv; vO = aOut.xyz; vC = aCol; vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.);
          float q = uTime * 1.3 + aOut.w * 6.28 + w.x * .6; w.xyz += vec3(sin(q), sin(q * 1.7) * .5, cos(q * .8)) * .035 * uWind * (1. + uv.y);
          vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `uniform sampler2D uMap; varying vec2 vUv; varying vec3 vW, vO, vC; ${LIGHT}
        void main(){ vec4 t = texture2D(uMap, vUv); if (t.a < .5) discard;
          vec3 n = normalize(vO), v = normalize(vW - cameraPosition), s = normalize(uSun); float sun = sunAt(vW);
          // light comes through a petal from behind as well as off its face
          vec3 c = vC * (.45 + .6 * t.r) * (uAmb * (.72 + .4 * n.y) + uSunC * sun * (max(dot(n, s), 0.) * 1.1 + .55 * pow(max(dot(v, s), 0.), 3.) + .12) + lampsAt(vW, n) * .8);
          gl_FragColor = vec4(grade(haze(c, vW)), 1.);
          #include <colorspace_fragment>
        }`,
    })), list.length);
    const o = new THREE.Object3D();
    list.forEach((l, i) => {
      o.position.copy(l.p); o.scale.setScalar(l.s);
      if (l.flat) o.rotation.set(-Math.PI / 2, 0, rnd() * 6.28); else if (l.up) o.rotation.set(0, rnd() * 6.28, 0); else { o.lookAt(l.p.x + l.out.x + (rnd() - 0.5) * 1.2, l.p.y + l.out.y * 0.6 + (rnd() - 0.5), l.p.z + l.out.z + (rnd() - 0.5) * 1.2 + 0.5); o.rotateZ(rnd() * 6.28); }
      o.updateMatrix(); m.setMatrixAt(i, o.matrix);
      out.set([l.out.x, l.out.y, l.out.z, rnd()], i * 4); col.set([l.c.r, l.c.g, l.c.b], i * 3);
    });
    g.setAttribute("aOut", new THREE.InstancedBufferAttribute(out, 4)); g.setAttribute("aCol", new THREE.InstancedBufferAttribute(col, 3));
    m.computeBoundingSphere(); keep(m); group.add(m);
  };
  const tint = (hex: string[]) => { const x = new THREE.Color(hex[Math.floor(rnd() * hex.length)]); return x.multiplyScalar(0.85 + rnd() * 0.35); };
  const VIOLET = ["#8d6cc4", "#a586d6", "#7857b0", "#b79ae0"], PINK = ["#d42a76", "#e8488f", "#b81f63", "#f0689f"], GREEN = ["#5d6b3a", "#75803f", "#4b5a35"], RED = ["#d8372b", "#ee5a3a", "#c42434"];
  const many = tier === 1 ? 0.5 : 1;
  const ball = (into: Leaf[], x: number, y: number, z: number, r: number, n: number, s: number, hex: string[], squash = 0.75) => {
    for (let i = 0; i < n * many; i++) {
      const out = new THREE.Vector3(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1).normalize(), d = r * (0.72 + rnd() * 0.32);
      into.push({ p: new THREE.Vector3(x + out.x * d, y + out.y * d * squash, z + out.z * d), out, s: s * (0.75 + rnd() * 0.6) * (tier === 1 ? 1.3 : 1), c: tint(hex) });
    }
  };
  const flowers: Leaf[] = [], green: Leaf[] = [], fallen: Leaf[] = [], yardEnd: Leaf[] = [], yardEndGreen: Leaf[] = [];
  const bark = solidMat("#5b4033", 0, 0, 1);
  const tree = (x: number, z: number, s: number) => {
    const limb = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, r0: number, r1: number) => {
      const a = new THREE.Vector3(x0, y0, z0).multiplyScalar(s), b = new THREE.Vector3(x1, y1, z1).multiplyScalar(s), d = b.clone().sub(a);
      return new THREE.CylinderGeometry(r1 * s, r0 * s, d.length(), 10).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())).translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
    };
    place([limb(0, 0, 0, 0.1, 1.3, 0, 0.24, 0.17), limb(0.1, 1.25, 0, -0.1, 2.6, 0.1, 0.17, 0.12), limb(-0.1, 2.5, 0.1, -1, 4, 0.3, 0.11, 0.05), limb(-0.1, 2.5, 0.1, 0.9, 4.1, -0.2, 0.11, 0.05), limb(0.05, 1.9, 0, 1.3, 3.3, 0.6, 0.08, 0.04), limb(-0.1, 2.5, 0.1, 0, 4.4, 0.6, 0.09, 0.04)], bark, x, z);
    for (const [a, b, d, r, n] of [[-1.1, 4.2, 0.3, 1.25, 120], [1, 4.3, -0.2, 1.3, 120], [0, 5, 0.4, 1.35, 130], [1.5, 3.5, 0.7, 0.8, 50], [-0.2, 4.1, 1.1, 1, 80]]) {
      ball(flowers, x + a * s, b * s, z + d * s, r * s, n, 0.62 * s, VIOLET);
      ball(green, x + a * s, b * s, z + d * s, r * 0.86 * s, n * 0.22, 0.6 * s, GREEN);
    }
    ground(1.6, 1.6, x, z);
    // petals on the ground, thickest under the tree
    for (let i = 0; i < 150 * many; i++) { const a = rnd() * 6.28, d = (0.4 + 3.4 * rnd() * rnd()) * s; fallen.push({ p: new THREE.Vector3(x + Math.cos(a) * d, 0.02, z + Math.sin(a) * d), out: new THREE.Vector3(0, 1, 0), s: 0.1 + rnd() * 0.12, c: tint(VIOLET), flat: true }); }
  };
  if (portrait) { tree(4.4, -5.2, 0.95); tree(-5, -2.6, 0.95); }
  else { tree(7.4, -5, 1.1); tree(-10.2, -4.2, 1.2); }
  // bougainvillea over the corner of the house and the neighbour's wall
  const vine = (into: Leaf[], leafy: Leaf[], x0: number, y0: number, x1: number, y1: number, z: number, n: number, r = 0.42) => {
    for (let i = 0; i < n * many; i++) {
      const t = rnd(), hang = rnd() * rnd() * 0.95;
      const out = new THREE.Vector3((rnd() - 0.5) * 0.8, 0.2 + rnd() * 0.5, 1).normalize();
      (rnd() < 0.24 ? leafy : into).push({ p: new THREE.Vector3(x0 + (x1 - x0) * t + (rnd() - 0.5) * 0.3, y0 + (y1 - y0) * t + 0.25 - hang + (rnd() - 0.5) * r, z + rnd() * 0.3 * (1.2 - hang * 0.5)), out, s: 0.42 + rnd() * 0.3, c: tint(into.length % 4 ? PINK : ["#f07aa8", "#c6246c"]) });
    }
  };
  vine(flowers, green, HOUSE - 0.1, 2.4, HOUSE - 0.35, 6.2, FRONT + 0.08, 130);
  vine(flowers, green, HOUSE - 0.2, 6.2, HOUSE * 0.56, 6.5, FRONT + 0.08, 120);
  vine(flowers, green, HOUSE, 5.5, HOUSE + 4.5, 5.4, FRONT + 0.08, 120);
  if (!portrait) vine(flowers, green, -HOUSE - TOWER - 1, 5.2, -HOUSE - TOWER - 0.1, 6.1, FRONT + 0.08, 60);
  green.forEach((l) => l.c.copy(tint(GREEN)));
  pots.forEach(([x, z, s], i) => { ball(green, x, 0.66 * s, z, 0.32 * s, 34, 0.3 * s, GREEN, 0.7); ball(flowers, x, 0.76 * s, z, 0.34 * s, 38, 0.2 * s, i % 2 ? RED : PINK, 0.7); });
  // the terrace, where the walk ends
  const tw = portrait ? 5 : 12;
  vine(yardEnd, yardEndGreen, -tw, 4.7, -tw * 0.32, 4.6, BACK_Z + 0.08, 170);
  vine(yardEnd, yardEndGreen, tw * 0.32, 4.6, tw, 4.7, BACK_Z + 0.08, 170);
  terrace.forEach(([x, z, s]) => { ball(yardEndGreen, x, 1.25 * s, z, 0.5 * s, 90, 0.42 * s, GREEN, 1); ball(yardEnd, x, 1.3 * s, z, 0.52 * s, 26, 0.16 * s, ["#f2a13c", "#f7b955"], 1); place([tube(0.04 * s, 0.7 * s, "y", 0, 0.75 * s, 0, 10)], bark, x, z); });
  yardEndGreen.forEach((l) => l.c.copy(tint(GREEN)));
  foliage(flowers, petals, plaza); foliage(green, leaves, plaza); foliage(fallen, petals, plaza, 0);
  ball(yardEnd, 0, 1.2, BACK_Z + 3.1, 0.17, 26, 0.17, PINK, 0.8);
  // the flowers somebody brought to the hospital
  {
    const x = HALF - (portrait ? 0.95 : 1.7) - 0.96, z = FACADE_Z - 45 - 6.4 - 1.1;
    ball(yardEndGreen, x, 1.1, z, 0.13, 22, 0.17, GREEN, 0.7);
    ball(yardEnd, x, 1.19, z, 0.17, 30, 0.15, ["#f2a62e", "#f7c04a", "#ee8a2a"], 0.75); ball(yardEnd, x, 1.23, z, 0.15, 24, 0.14, [...PINK, "#fff0e2"], 0.8);
    place([-0.05, 0, 0.05].map((d) => tube(0.005, 0.22, "y", d, 1.05, d * 0.6, 6)), solidMat("#5d6b3a"), x, z);
  }
  // dry grass that grew at the foot of the border posts anyway
  const blades = spray((g, r) => { for (let i = 0; i < 26; i++) { const x = 40 + r() * 176, l = 120 + r() * 135; g.fillStyle = `rgb(${l},${l},${l})`; g.beginPath(); g.moveTo(x - 5, 256); g.quadraticCurveTo(x, 150, x + (r() - 0.5) * 130, 14 + r() * 110); g.quadraticCurveTo(x + 9, 160, x + 5, 256); g.fill(); } });
  const tufts: Leaf[] = [];
  for (let i = 0; i < 150 * many; i++) { const s = 0.28 + rnd() * rnd() * 0.6; tufts.push({ p: new THREE.Vector3(-HALF + (portrait ? 0.7 : 1.2) + (rnd() - 0.72) * 0.9, s * 0.48, -45.4 + (rnd() - 0.5) * 9.4), out: new THREE.Vector3(0.6, 0.8, 0), s, c: tint(["#c9a45c", "#b58b46", "#d8bd7c", "#8f8a4c"]), up: true }); }
  foliage(tufts, blades, always, 0.8);
  foliage(yardEnd, petals, always); foliage(yardEndGreen, leaves, always);

  // ---------- papel picado ----------
  const cut = (() => {
    const el = document.createElement("canvas"); el.width = 1024; el.height = 320;
    const g = el.getContext("2d")!;
    for (let i = 0; i < 4; i++) {
      g.save(); g.translate(i * 256, 0); g.fillStyle = "#fff";
      g.beginPath(); g.moveTo(8, 0); g.lineTo(248, 0); g.lineTo(248, 270);
      for (let q = 0; q < 6; q++) g.quadraticCurveTo(248 - q * 40 - 20, 330, 248 - (q + 1) * 40, 270);
      g.closePath(); g.fill();
      g.globalCompositeOperation = "destination-out";
      const dot = (x: number, y: number, a: number, b = a, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, 6.28); g.fill(); };
      for (let q = 0; q < 6; q++) { dot(28 + q * 40, 26, 9); dot(28 + q * 40, 268, 11, 15); }
      for (let q = 0; q < 5; q++) { dot(22, 66 + q * 42, 7, 13); dot(234, 66 + q * 42, 7, 13); }
      g.translate(128, 148);
      if (i === 0) for (let q = 0; q < 8; q++) { g.rotate(Math.PI / 4); dot(48, 0, 30, 13); dot(78, 32, 8); } // flower
      if (i === 1) { g.beginPath(); g.moveTo(0, 66); g.bezierCurveTo(-120, -20, -56, -92, 0, -34); g.bezierCurveTo(56, -92, 120, -20, 0, 66); g.fill(); dot(-68, 62, 12); dot(68, 62, 12); } // heart
      if (i === 2) { dot(0, 0, 26); for (let q = 0; q < 12; q++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(38, -9); g.lineTo(82, 0); g.lineTo(38, 9); g.fill(); } } // sun
      if (i === 3) { dot(-6, 12, 44, 20, -0.35); dot(42, -14, 17); g.beginPath(); g.moveTo(58, -18); g.lineTo(82, -10); g.lineTo(57, -6); g.fill(); g.beginPath(); g.moveTo(-14, 4); g.quadraticCurveTo(-34, -74, 16, -84); g.quadraticCurveTo(22, -30, 12, 2); g.fill(); g.beginPath(); g.moveTo(-40, 20); g.lineTo(-88, 14); g.lineTo(-74, 46); g.fill(); } // dove
      g.restore();
    }
    const t = keep(new THREE.CanvasTexture(el)); t.anisotropy = 8; return t;
  })();
  const PAPER = ["#e23d80", "#f4a62a", "#2f5fb0", "#d2342c", "#8b5cc2", "#fff0d2"].map((x) => new THREE.Color(x));
  const strings = (rows: [number, number, number, number, number, number, number][], group: THREE.Group) => {
    const P: number[] = [], T: number[] = [], C: number[] = [], H: number[] = [], L: number[] = [];
    let seed = 0;
    for (const [x0, y0, z0, x1, y1, z1, sag] of rows) {
      const at = (t: number) => new THREE.Vector3(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - sag * 4 * t * (1 - t), z0 + (z1 - z0) * t);
      const n = Math.max(3, Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.56));
      for (let i = 0; i < 32; i++) L.push(...at(i / 32).toArray(), ...at((i + 1) / 32).toArray());
      for (let i = 0; i < n; i++) {
        const a = at((i + 0.08) / n), b = at((i + 0.92) / n), tile = seed % 4, col = PAPER[(seed * 5 + 2) % 6], h = 0.6; seed++;
        for (let r = 0; r < 4; r++) for (const [u, w] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) {
          const v = (r + w) / 4, e = u ? b : a; P.push(e.x, e.y - v * h, e.z); T.push((tile + 0.02 + u * 0.96) / 4, 1 - v); C.push(col.r, col.g, col.b); H.push(v, seed);
        }
      }
    }
    const g = keep(new THREE.BufferGeometry());
    g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(T, 2)); g.setAttribute("aCol", new THREE.Float32BufferAttribute(C, 3)); g.setAttribute("aH", new THREE.Float32BufferAttribute(H, 2));
    const m = new THREE.Mesh(g, keep(new THREE.ShaderMaterial({
      side: THREE.DoubleSide, uniforms: { ...day, uMap: { value: cut } },
      vertexShader: `attribute vec3 aCol; attribute vec2 aH; varying vec2 vUv; varying vec3 vW, vC; uniform float uTime;
        void main(){ vUv = uv; vC = aCol; vec3 p = position; float g = .6 + .4 * sin(uTime * .37 + p.x * .22), q = uTime * 2.1 + p.x * 1.1 + aH.y * .7;
          p.z += (sin(q) * .16 + sin(q * 2.3 + aH.x * 3.) * .05 + .07) * aH.x * g; p.y += (1. - cos(sin(q) * .5)) * .3 * aH.x; p.y += sin(uTime * .8 + p.x * .3) * .02;
          vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `uniform sampler2D uMap; varying vec2 vUv; varying vec3 vW, vC; ${LIGHT}
        void main(){ if (texture2D(uMap, vUv).a < .5) discard; vec3 v = normalize(vW - cameraPosition);
          // tissue paper: the sunrise shines through it
          vec3 c = vC * (uAmb * .95 + uSunC * sunAt(vW) * (.22 + .75 * pow(max(dot(v, normalize(uSun)), 0.), 2.)) + lampsAt(vW, vec3(0., -1., 0.)) * .7 + vec3(1., .7, .42) * uLamp * .1);
          gl_FragColor = vec4(grade(haze(c, vW)), 1.);
          #include <colorspace_fragment>
        }`,
    })));
    const lg = keep(new THREE.BufferGeometry()); lg.setAttribute("position", new THREE.Float32BufferAttribute(L, 3));
    group.add(m, new THREE.LineSegments(lg, keep(new THREE.LineBasicMaterial({ color: "#2a2230" }))));
  };
  const w = portrait ? 6 : 11;
  strings([[-w, 9.3, -6.2, w, 8.9, -6.2, 0.75], [-w, 8, 1.6, w, 7.4, 0.6, 1.05]], plaza);
  strings([[-tw, 5.6, BACK_Z + 5.4, tw, 5.5, BACK_Z + 5.4, 0.8], [-tw, 5.6, BACK_Z + 8.6, tw, 5.8, BACK_Z + 8.2, 0.9]], always);

  // ---------- cloth: a thin curtain behind the hospital bed, and a woven rug under the family's table ----------
  {
    const g = keep(new THREE.PlaneGeometry(3.9, 2.65, 60, 8));
    const m = new THREE.Mesh(g, keep(new THREE.ShaderMaterial({
      side: THREE.DoubleSide, uniforms: day,
      vertexShader: `varying vec2 vUv; varying vec3 vW, vN; uniform float uTime; void main(){ vUv = uv; vec3 p = position; float h = 1. - uv.y, f = p.x * 13. + sin(p.x * 3.) * 1.2, wind = sin(uTime * .8 + p.x * 1.3) * .09 * h * h;
        p.z += sin(f) * (.045 + .02 * h) + wind; vN = normalize(mat3(modelMatrix) * vec3(-cos(f) * .75, 0., 1.)); vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `varying vec2 vUv; varying vec3 vW, vN; ${LIGHT} void main(){ vec3 v = normalize(cameraPosition - vW), n = normalize(vN); if (dot(n, v) < 0.) n = -n;
        float weave = .95 + .08 * noise(vUv * vec2(900., 500.)), hem = smoothstep(.03, .034, vUv.y);
        vec3 c = vec3(.80, .87, .90) * weave * mix(.86, 1., hem) * (uAmb * (.62 + .4 * abs(n.z) + .22 * pow(1. - max(dot(n, v), 0.), 3.)) + uSunC * sunAt(vW) * (max(dot(n, normalize(uSun)), 0.) * .9 + .25));
        gl_FragColor = vec4(grade(haze(c, vW)), 1.);\n#include <colorspace_fragment>\n}`,
    })));
    m.position.set(HALF - 0.32, 1.62, FACADE_Z - 45 - 6.2); m.rotation.y = -Math.PI / 2; always.add(m);
    place([tube(0.025, 4.1, "z", -0.32, 2.98, 0, 12)], iron, HALF, FACADE_Z - 45 - 6.2);

    const el = document.createElement("canvas"); el.width = 1024; el.height = 512;
    const x = el.getContext("2d")!, dye = ["#a8322a", "#e0892c", "#f2c14e", "#2f5a94", "#1f2c44", "#d83c78", "#f3e2c4"];
    for (let q = 0, i = 0; q < 1024; i++) { const wd = [46, 10, 22, 6, 34, 8, 16][i % 7]; x.fillStyle = dye[(i * 3 + Math.floor(i / 7)) % 7]; x.fillRect(q, 0, wd + 1, 512); q += wd; }
    x.fillStyle = "#1f2c44"; x.beginPath(); x.moveTo(512, 40); x.lineTo(700, 256); x.lineTo(512, 472); x.lineTo(324, 256); x.fill();
    dye.forEach((d, i) => { if (i > 5) return; const k_ = 0.86 - i * 0.14; x.fillStyle = dye[[6, 0, 2, 5, 3, 1][i]]; x.beginPath(); x.moveTo(512, 256 - 216 * k_); x.lineTo(512 + 188 * k_, 256); x.lineTo(512, 256 + 216 * k_); x.lineTo(512 - 188 * k_, 256); x.fill(); });
    const t = keep(new THREE.CanvasTexture(el)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const rug = new THREE.Mesh(keep(new THREE.PlaneGeometry(portrait ? 4 : 5.6, 3.4)), keep(new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { ...day, uMap: { value: t } },
      vertexShader: `varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `uniform sampler2D uMap; varying vec2 vUv; varying vec3 vW; ${LIGHT} void main(){ float fr = min(vUv.x, 1. - vUv.x); if (fr < .022 && fract(vUv.y * 70.) > .62) discard;
        vec3 c = mix(texture2D(uMap, vUv).rgb, vec3(.9, .82, .68), step(fr, .022)) * (.72 + .36 * noise(vUv * vec2(420., 60.)) + .12 * sin(vUv.y * 900.) * (1. - smoothstep(4., 9., distance(vW, cameraPosition))));
        gl_FragColor = vec4(grade(haze(c * (uAmb * .95 + uSunC * sunAt(vW) * .5), vW)), 1.);\n#include <colorspace_fragment>\n}`,
    })));
    rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.012, BACK_Z + 3.2); rug.renderOrder = 5.5; always.add(rug);
  }

  // ---------- small bulbs, and the glow around every lamp ----------
  {
    const at: number[] = [], sz: number[] = [];
    sky.lamps.forEach((l) => { at.push(l[0], l[1], l[2] + 0.12); sz.push(1.9, rnd()); });
    const bulbs: number[] = [];
    const run = (a: number[], b: number[], sag: number, n: number) => { for (let i = 0; i <= n; i++) { const t = i / n; bulbs.push(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t); } };
    const [l, r] = [sky.lamps[2], sky.lamps[3]];
    run([-HOUSE + 0.2, 5.7, FRONT + 0.2], [l[0], l[1] + 0.5, l[2]], 0.5, 9);
    run([HOUSE - 0.2, 5.7, FRONT + 0.2], [r[0], r[1] + 0.5, r[2]], 0.4, 7);
    run([-HOUSE + 0.2, 5.8, FRONT + 0.2], [-DOOR - 0.3, 6.2, FRONT + 0.2], 0.35, 8);
    run([DOOR + 0.3, 6.2, FRONT + 0.2], [HOUSE - 0.2, 5.8, FRONT + 0.2], 0.35, 8);
    run([-tw * 0.5, 4.56, BACK_Z + 0.4], [tw * 0.5, 4.56, BACK_Z + 0.4], 0.14, 14);
    for (let i = 0; i < bulbs.length; i += 3) { at.push(bulbs[i], bulbs[i + 1], bulbs[i + 2]); sz.push(0.34, rnd()); }
    const g = keep(new THREE.BufferGeometry()); g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3)); g.setAttribute("aS", new THREE.Float32BufferAttribute(sz, 2));
    const p = new THREE.Points(g, keep(new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...day, uPx: px },
      vertexShader: `attribute vec2 aS; uniform float uPx, uTime, uLamp; varying float vK, vB; void main(){ vec4 v = viewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * v; gl_PointSize = min(uPx * aS.x / -v.z, 420.); vB = step(aS.x, 1.); vK = (.35 + .65 * min(uLamp, 1.)) * (.92 + .08 * sin(uTime * (1.4 + aS.y * 2.) + aS.y * 40.)) * smoothstep(.6, 2.4, -v.z); }`,
      fragmentShader: `varying float vK, vB; void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = pow(max(1. - d, 0.), 2.6) * .55 + vB * smoothstep(.3, .16, d); gl_FragColor = vec4(vec3(1., .72, .4) * a * vK, 1.);\n#include <colorspace_fragment>\n}`,
    })));
    p.frustumCulled = false; p.renderOrder = 9; always.add(p);
  }

  // ---------- doves over the tower ----------
  {
    const P: number[] = [], B: number[] = [];
    const n = 9;
    for (let i = 0; i < n; i++) for (const t of [[0, 0, 0.2, 0, 0.02, -0.2, 0.5, 0.05, -0.04], [0, 0, 0.2, 0, 0.02, -0.2, -0.5, 0.05, -0.04], [0.045, 0, 0, -0.045, 0, 0, 0, 0.03, 0.27], [0.045, 0, 0, -0.045, 0, 0, 0, 0, -0.32]]) { P.push(...t); for (let j = 0; j < 3; j++) B.push(i / n, dice(i * 31 + 7)()); }
    const g = keep(new THREE.BufferGeometry()); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("aB", new THREE.Float32BufferAttribute(B, 2));
    const m = new THREE.Mesh(g, keep(new THREE.ShaderMaterial({
      side: THREE.DoubleSide, uniforms: day,
      vertexShader: `attribute vec2 aB; uniform float uTime; varying vec3 vW; void main(){ vec3 p = position; float s = aB.y, a = -uTime * (.2 + s * .05) + aB.x * 2.4 + step(.5, aB.x) * 2.6;
        p.y += abs(p.x) * sin(uTime * (8. + s * 3.) + aB.x * 40.) * .75 * (.55 + .45 * sin(uTime * .6 + s * 9.));
        vec2 r = vec2(${portrait ? "3.4" : "6.5"} + s * 3., 3.5 + s * 2.); vec3 f = normalize(vec3(sin(a) * r.x, 0., -cos(a) * r.y)), side = vec3(f.z, 0., -f.x);
        vec3 w = vec3(${towerX.toFixed(2)} + 2. + cos(a) * r.x, ${portrait ? "9.6" : "9.2"} + s * 1.5 + sin(a * 2. + s * 6.) * .5, ${(FACADE_Z + 0.5).toFixed(2)} + sin(a) * r.y) + (side * p.x + f * p.z) * .85 + vec3(0., p.y, 0.) * .85;
        vW = w; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`,
      fragmentShader: `varying vec3 vW; ${LIGHT} void main(){ gl_FragColor = vec4(grade(haze(vec3(1., .96, .9) * (uAmb * 1.1 + uSunC * .45), vW)), 1.);\n#include <colorspace_fragment>\n}`,
    })));
    m.frustumCulled = false; plaza.add(m);
  }

  return {
    tick(now: number, walkZ: number, pxPerM: number) {
      px.value = pxPerM;
      plaza.visible = walkZ > FACADE_Z - 1;
      for (const b of bells) { const a = Math.sin(now / 900 + b.seed) * 0.16 * (0.6 + 0.4 * Math.sin(now / 5200)); b.m.forEach((m) => (m.rotation.x = a)); }
    },
  };
}
