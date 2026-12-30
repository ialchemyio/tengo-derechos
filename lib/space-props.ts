// The two big things people meet inside the house: the patrol car and the hospital bed.
// Built from plain shapes, like the rest. Measurements are metres; z grows toward the visitor.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";

type Mat = THREE.ShaderMaterial;
type Kit = {
  portrait: boolean;
  font: string;
  day: Record<string, THREE.IUniform>;
  LIGHT: string;
  keep: <T extends { dispose: () => void }>(x: T) => T;
  build: (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, ry?: number) => readonly [THREE.Mesh, THREE.Mesh];
  place: (parts: THREE.BufferGeometry[], m: THREE.Material, x: number, z: number) => readonly [THREE.Mesh, THREE.Mesh];
  box: (w: number, h: number, d: number, x: number, y: number, z: number, rx?: number) => THREE.BufferGeometry;
  tube: (r: number, len: number, axis: "x" | "y" | "z", x: number, y: number, z: number, seg?: number) => THREE.BufferGeometry;
  ground: (w: number, d: number, x: number, z: number) => void;
  solidMat: (color: string, glow?: number, gloss?: number, kind?: number) => Mat;
};
type P2 = [number, number];
type P3 = [number, number, number];

const each = (g: THREE.BufferGeometry, f: (v: THREE.Vector3) => void) => {
  const p = g.getAttribute("position"), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); f(v); p.setXYZ(i, v.x, v.y, v.z); }
  return g;
};
const wire = (r: number, pts: P3[], seg = 40) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "catmullrom", 0.2), seg, r, 10);
const ball = (rx: number, ry: number, rz: number, x: number, y: number, z: number, seg = 28) => new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7)).scale(rx, ry, rz).translate(x, y, z);
/** A stuffed shape: a ball pushed toward a box, as a pillow is. */
const puff = (w: number, h: number, d: number) => {
  const q = (n: number, k: number) => Math.sign(n) * Math.pow(Math.abs(n), k);
  const g = each(new THREE.SphereGeometry(1, 40, 26), (v) => v.set(q(v.x, 0.5) * w * 0.5, q(v.y, 0.85) * h * 0.5, q(v.z, 0.5) * d * 0.5));
  g.computeVertexNormals();
  return g;
};

/** Returns the light bar's pulse: call it every frame. */
export function patrolCar(c: Kit, x: number, z: number, side: number) {
  const { portrait, place, build, box, tube, solidMat, keep } = c;
  const w = portrait ? 1.5 : 1.8, q = -side; // q points at the visitor's side of the car
  // the cabin leans in toward the roof, and the nose and tail round off
  const shape = (g: THREE.BufferGeometry) => toCreasedNormals(each(g, (v) => {
    v.x *= (1 - Math.max(v.y - 1.03, 0) * 0.42) * (1 - 0.11 * Math.pow(Math.min(Math.abs(v.z) / 2.4, 1), 5));
  }), 0.7);
  const slab = (s: THREE.Shape | P2[], width: number, bevel = 0) => {
    const sh = s instanceof THREE.Shape ? s : new THREE.Shape(s.map(([a, b]) => new THREE.Vector2(a, b)));
    return shape(new THREE.ExtrudeGeometry(sh, { depth: width - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 18 }).translate(0, 0, -(width - bevel * 2) / 2).rotateY(Math.PI / 2));
  };
  const FRONT = 1.4, REAR = -1.38, R = 0.43;
  const body = new THREE.Shape();
  body.moveTo(-2.34, 0.44);
  body.lineTo(-2.2, 0.32); body.lineTo(REAR - R, 0.32); body.absarc(REAR, 0.36, R, Math.PI, 0, true);
  body.lineTo(FRONT - R, 0.3); body.absarc(FRONT, 0.36, R, Math.PI, 0, true);
  body.lineTo(2.26, 0.32); body.quadraticCurveTo(2.42, 0.42, 2.4, 0.66); body.bezierCurveTo(2.38, 0.86, 2.0, 0.93, 1.06, 1.0);
  body.lineTo(-1.6, 1.03); body.lineTo(-2.2, 1.02); body.quadraticCurveTo(-2.38, 1, -2.4, 0.76);

  const black = solidMat("#2a3350", 0, 2.6), white = solidMat("#f1ece2", 0, 2), rubber = solidMat("#14151b", 0, 0.4), trim = solidMat("#0f1119", 0, 1), chrome = solidMat("#a9adb6", 0, 6);
  place([slab(body, w, 0.05)], black, x, z);
  place([box(w - 0.24, 0.5, 4, 0, 0.5, 0)], trim, x, z); // the dark behind the wheels
  // white doors and roof, black everywhere else
  place([
    slab([[-0.98, 0.37], [0.9, 0.37], [0.9, 0.985], [-0.98, 0.995]], w + 0.012),
    slab([[0.3, 1.475], [0.12, 1.545], [-0.94, 1.545], [-1.14, 1.475]], w - 0.14, 0.03),
    ...[[[1.06, 1], [0.95, 1], [0.2, 1.5], [0.32, 1.5]], [[-0.02, 1], [-0.12, 1], [-0.12, 1.5], [-0.04, 1.5]], [[-1.02, 1], [-1.62, 1.02], [-1.16, 1.5], [-0.98, 1.5]]].map((s) => slab(s as P2[], w - 0.1)),
  ], white, x, z);
  place([slab([[-1.72, 1], [1.04, 0.99], [0.27, 1.49], [-1.12, 1.49]], w - 0.13)], solidMat("#1b2740", 0, 5), x, z);
  // seams, sills and bumpers
  place([...[-0.9, 0.05, 0.98].map((dz) => box(w + 0.018, 0.6, 0.012, 0, 0.68, dz)), box(w + 0.03, 0.07, 1.86, 0, 0.35, 0.03), box(w * 0.86, 0.15, 0.09, 0, 0.46, 2.45), box(w * 0.8, 0.012, 0.03, 0, 0.97, 2.43)], trim, x, z);
  place([
    ...[-0.72, 0.22].map((dz) => box(w + 0.05, 0.03, 0.15, 0, 0.88, dz)), box(w * 0.5, 0.03, 0.03, 0, 0.93, 2.45),
    tube(0.035, 0.12, "z", 0.5 * w - 0.34, 0.3, 2.42, 16), wire(0.006, [[0.3, 1.02, 1.9], [0.3, 1.3, 1.95], [0.3, 1.62, 2.04]], 12),
  ], chrome, x, z);
  place([-1, 1].flatMap((e) => [ball(0.1, 0.075, 0.06, e * (w / 2 + 0.08), 1.08, -0.72, 18), box(0.14, 0.03, 0.04, e * (w / 2), 1.03, -0.72)]), black, x, z);
  // wheels: a rounded tire, a steel rim with holes, a chrome cap
  const tire = () => new THREE.LatheGeometry([[0.2, -0.1], [0.33, -0.115], [0.365, -0.085], [0.37, 0], [0.365, 0.085], [0.33, 0.115], [0.2, 0.1]].map(([a, b]) => new THREE.Vector2(a, b)), 44).rotateZ(-Math.PI / 2);
  const axles = [-FRONT, -REAR].flatMap((dz) => [-1, 1].map((e) => [e * (w / 2 - 0.09), dz, e] as const));
  place(axles.map(([a, dz]) => tire().translate(a, 0.37, dz)), rubber, x, z);
  place(axles.flatMap(([a, dz, e]) => [tube(0.225, 0.15, "x", a + e * 0.01, 0.37, dz, 36), new THREE.TorusGeometry(0.215, 0.016, 8, 36).rotateY(Math.PI / 2).translate(a + e * 0.09, 0.37, dz), ball(0.05, 0.075, 0.075, a + e * 0.09, 0.37, dz, 18)]), chrome, x, z);
  place(axles.flatMap(([a, dz, e]) => Array.from({ length: 10 }, (_, i) => tube(0.026, 0.02, "x", a + e * 0.082, 0.37 + Math.sin(i * 0.6283) * 0.15, dz + Math.cos(i * 0.6283) * 0.15, 10))), trim, x, z);
  // tail lights that wrap the corner, a plate, a reversing light
  place([-1, 1].map((e) => box(0.34, 0.13, 0.14, e * (w / 2 - 0.27), 0.82, 2.405)), solidMat("#c4251b", 0.5, 2), x, z);
  place([-1, 1].map((e) => box(0.09, 0.09, 0.11, e * (w / 2 - 0.37), 0.82, 2.432)), solidMat("#fff1dc", 0.3, 2), x, z);
  place([box(0.46, 0.16, 0.03, 0, 0.73, 2.455)], solidMat("#f6ead6"), x, z);

  // the word on the doors
  const el = document.createElement("canvas");
  el.width = 1024; el.height = 256;
  const g = el.getContext("2d")!;
  g.fillStyle = "#1f3563"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `800 condensed 190px ${c.font}`;
  if ("letterSpacing" in g) g.letterSpacing = "14px";
  g.fillText("POLICE", 512, 118); g.fillRect(150, 226, 724, 14);
  const t = keep(new THREE.CanvasTexture(el));
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const word = keep(new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...c.day, uMap: { value: t } },
    vertexShader: `varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec2 vUv; varying vec3 vW; uniform sampler2D uMap; ${c.LIGHT} void main(){ vec4 k = texture2D(uMap, vUv); gl_FragColor = vec4(grade(k.rgb * uAmb * .9), k.a);\n#include <colorspace_fragment>\n}`,
  }));
  build(new THREE.PlaneGeometry(1.42, 0.355), word, x + q * (w / 2 + 0.03), 0.66, z + 0.03, (q * Math.PI) / 2);

  // the light bar: two slow, soft pulses, never a strobe
  place([box(w * 0.66, 0.035, 0.24, 0, 1.595, 0.36), ...[-1, 1].map((e) => box(0.05, 0.07, 0.12, e * w * 0.24, 1.565, 0.36))], trim, x, z);
  const lens = (e: number, color: string) => {
    const m = solidMat(color, 0.4, 2);
    build(new RoundedBoxGeometry(w * 0.27, 0.1, 0.23, 4, 0.045), m, x + e * w * 0.185, 1.66, z + 0.36);
    return m;
  };
  place([box(w * 0.09, 0.085, 0.2, 0, 1.655, 0.36)], solidMat("#fff3dd", 0.35), x, z);
  const red = lens(-1, "#e8301f"), blue = lens(1, "#2c62e8");
  c.ground(w + 0.3, 5, x, z);
  return (now: number) => {
    const a = 0.5 + 0.5 * Math.sin(now / 520);
    red.uniforms.uGlow.value = 0.18 + 0.8 * a * a;
    blue.uniforms.uGlow.value = 0.18 + 0.8 * (1 - a) * (1 - a);
  };
}

export function hospitalBed(c: Kit, x: number, z: number, side: number) {
  const { place, box, tube, solidMat } = c, s = side;
  const steel = solidMat("#9a9ea8", 0, 5), dark = solidMat("#1d2333", 0, 1), linen = solidMat("#fbf6ec", 0, 0, 5), panel = solidMat("#dfe6ea", 0, 1.4), blue = solidMat("#3a5f94", 0, 0, 5);
  const pad = (w: number, h: number, d: number, r: number) => new RoundedBoxGeometry(w, h, d, 5, r);

  // frame, lift arms and casters
  place([
    box(1, 0.07, 2.3, 0, 0.6, 0), box(0.62, 0.06, 1.7, 0, 0.27, 0),
    ...[-1, 1].flatMap((a) => [box(0.05, 0.05, 1.02, a * 0.27, 0.44, 0.3, 0.36), box(0.05, 0.05, 1.02, a * 0.27, 0.44, -0.3, -0.36), tube(0.02, 2.24, "z", a * 0.51, 0.66, 0, 12)]),
    ...[-1, 1].flatMap((a) => [-0.86, 0.86].flatMap((b) => [tube(0.022, 0.12, "y", a * 0.36, 0.22, b, 12), box(0.07, 0.03, 0.09, a * 0.36, 0.165, b)])),
    // rails with rounded corners, one pair at the pillow and one lower down
    ...[-1, 1].flatMap((a) => [[-0.62, -0.02], [0.14, 0.86]].flatMap(([f, t]) => [
      wire(0.019, [[a * 0.545, 0.66, f], [a * 0.545, 1.0, f], [a * 0.545, 1.075, f + 0.07], [a * 0.545, 1.075, t - 0.07], [a * 0.545, 1.0, t], [a * 0.545, 0.66, t]]),
      wire(0.012, [[a * 0.545, 0.87, f], [a * 0.545, 0.87, t]], 4), tube(0.012, 0.4, "y", a * 0.545, 0.87, (f + t) / 2, 10),
    ])),
  ], steel, x, z);
  place([-1, 1].flatMap((a) => [-0.86, 0.86].map((b) => tube(0.085, 0.05, "x", a * 0.36, 0.09, b, 26))), dark, x, z);
  place([pad(1, 0.4, 0.05, 0.022).translate(0, 0.84, 1.18), pad(1, 0.62, 0.05, 0.022).translate(0, 1.04, -1.2)], panel, x, z);
  place([pad(0.56, 0.05, 0.02, 0.009).translate(0, 0.93, 1.21)], solidMat("#a93a4c", 0, 1), x, z);

  // mattress, raised back, two pillows
  place([pad(0.94, 0.17, 1.44, 0.065).translate(0, 0.74, 0.42), pad(0.94, 0.16, 0.98, 0.065).rotateX(0.62).translate(0, 1.0, -0.66)], linen, x, z);
  place([puff(0.74, 0.2, 0.44).rotateX(0.66).translate(0.02, 1.3, -0.82), puff(0.66, 0.16, 0.38).rotateX(0.75).rotateZ(0.05).translate(-0.02, 1.36, -0.68)], solidMat("#ffffff", 0, 0, 5), x, z);
  // a blanket that hangs over the sides, with its top turned down
  const cloth = (z0: number, z1: number, lift: number, drop: number) => {
    const g = each(new THREE.PlaneGeometry(1, 1, 90, 36).rotateX(-Math.PI / 2), (v) => {
      const u = v.x * (0.96 + drop * 2), l = z0 + (v.z + 0.5) * (z1 - z0), out = Math.max(Math.abs(u) - 0.45, 0), e = Math.sign(u);
      const bend = Math.min(out / 0.09, 1), fold = Math.sin(l * 17 + e) * 0.016 + Math.sin(l * 39) * 0.006;
      const top = 0.832 + lift + Math.sin(u * 7 + l * 4) * 0.006 + Math.sin(l * 11 - u * 5) * 0.005;
      v.set(e * (Math.min(Math.abs(u), 0.45) + 0.045 * Math.sin((bend * Math.PI) / 2) + lift * 0.6 + bend * fold * Math.min(out * 5, 1)), top - (out < 0.09 ? 0.045 * (1 - Math.cos((bend * Math.PI) / 2)) : out - 0.045), l);
    });
    g.computeVertexNormals();
    return g;
  };
  place([cloth(-0.02, 1.13, 0, 0.23)], blue, x, z);
  place([cloth(-0.04, 0.2, 0.012, 0.2)], linen, x, z);

  // drip stand and a small monitor on the wall side
  const px = s * 0.8, pz = -1.02;
  place([
    tube(0.016, 2.2, "y", px, 1.2, pz, 14), wire(0.012, [[px - 0.16, 2.24, pz], [px - 0.15, 2.32, pz], [px, 2.3, pz], [px + 0.15, 2.32, pz], [px + 0.16, 2.24, pz]], 24),
    ...Array.from({ length: 5 }, (_, i) => box(0.26, 0.025, 0.03, 0.13, 0, 0).rotateY(i * 1.2566).translate(px, 0.1, pz)),
  ], steel, x, z);
  place(Array.from({ length: 5 }, (_, i) => ball(0.03, 0.03, 0.03, px + Math.cos(i * 1.2566) * 0.25, 0.045, pz - Math.sin(i * 1.2566) * 0.25, 12)), dark, x, z);
  place([pad(0.17, 0.27, 0.06, 0.028).translate(px - 0.15, 2.06, pz)], solidMat("#e6eef5", 0.35, 2), x, z);
  place([wire(0.006, [[px - 0.15, 1.92, pz], [px - 0.15, 1.6, pz + 0.03], [px - 0.3, 1.25, pz + 0.3], [px - 0.42, 0.98, pz + 0.7], [px - 0.5, 0.9, pz + 0.9]], 40)], solidMat("#eef4f8", 0.4), x, z);
  place([pad(0.36, 0.27, 0.07, 0.02).translate(px, 1.62, pz + 0.05)], dark, x, z);
  place([box(0.31, 0.21, 0.01, px, 1.625, pz + 0.088)], solidMat("#12243d", 0.6), x, z);
  const beat: P2[] = [[-0.14, 0], [-0.08, 0], [-0.065, 0.012], [-0.05, 0], [-0.035, -0.012], [-0.02, 0.066], [-0.004, -0.032], [0.01, 0], [0.05, 0.016], [0.075, 0], [0.14, 0]];
  place([wire(0.0035, beat.map(([a, b]) => [px + a, 1.635 + b, pz + 0.096]), 120)], solidMat("#ffd08a", 1), x, z);

  // the table at the bedside: a vase (its flowers are in space-plaza.ts) and a glass of water
  const tx = -s * 0.9, tz = -1.1;
  place([pad(0.48, 0.6, 0.42, 0.02).translate(tx, 0.44, tz)], solidMat("#e9dcc4", 0, 0.8), x, z);
  place([pad(0.54, 0.035, 0.48, 0.015).translate(tx, 0.76, tz)], solidMat("#9a5a33", 0, 1.2, 2), x, z);
  place([-0.11, 0.11].flatMap((d) => [box(0.42, 0.006, 0.01, tx, 0.44 + d + 0.12, tz + 0.212), box(0.12, 0.02, 0.025, tx, 0.44 + d, tz + 0.22)]), steel, x, z);
  place([new THREE.LatheGeometry([[0, 0], [0.055, 0], [0.085, 0.06], [0.08, 0.13], [0.045, 0.19], [0.06, 0.225], [0.05, 0.225], [0, 0.2]].map(([a, b]) => new THREE.Vector2(a, b)), 30).translate(tx - 0.06, 0.777, tz)], solidMat("#2f5a94", 0, 3), x, z);
  place([tube(0.03, 0.1, "y", tx + 0.15, 0.828, tz + 0.12, 20)], solidMat("#dfeaf2", 0.2, 4), x, z);
  c.ground(0.6, 0.6, x + tx, z + tz);

  // a teddy bear, sitting up against the pillows and looking at whoever comes in
  const sit = (parts: THREE.BufferGeometry[]) => parts.map((g) => g.rotateX(-0.12).rotateY(-s * 0.42).scale(1.16, 1.16, 1.16).translate(-s * 0.1, 0.845, 0.02));
  const limb = (a: P3, b: P3, r: number) => {
    const p = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(p);
    return new THREE.CapsuleGeometry(r, d.length(), 8, 20).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())).translate(a[0] + d.x / 2, a[1] + d.y / 2, a[2] + d.z / 2);
  };
  place(sit([
    ball(0.132, 0.15, 0.115, 0, 0.15, 0, 36), ball(0.122, 0.112, 0.108, 0, 0.375, 0.01, 36),
    ...[-1, 1].flatMap((e) => [ball(0.046, 0.046, 0.026, e * 0.092, 0.462, 0), limb([e * 0.115, 0.225, 0.03], [e * 0.165, 0.115, 0.1], 0.043), limb([e * 0.07, 0.055, 0.07], [e * 0.105, 0.052, 0.2], 0.053)]),
  ]), solidMat("#b57a45", 0, 0, 6), x, z);
  place(sit([
    ball(0.058, 0.046, 0.045, 0, 0.35, 0.102), ball(0.088, 0.1, 0.03, 0, 0.145, 0.094),
    ...[-1, 1].flatMap((e) => [ball(0.028, 0.028, 0.014, e * 0.092, 0.462, 0.018), ball(0.037, 0.037, 0.012, e * 0.108, 0.052, 0.247)]),
  ]), solidMat("#edcf9f", 0, 0, 6), x, z);
  place(sit([...[-1, 1].map((e) => ball(0.0145, 0.016, 0.01, e * 0.043, 0.4, 0.11, 16)), ball(0.019, 0.013, 0.012, 0, 0.368, 0.143, 16), wire(0.003, [[-0.018, 0.334, 0.143], [0, 0.329, 0.149], [0, 0.352, 0.149], [0, 0.329, 0.149], [0.018, 0.334, 0.143]], 24)]), solidMat("#1c1411", 0, 5), x, z);
  place(sit([...[-1, 1].map((e) => ball(0.05, 0.032, 0.018, e * 0.046, 0.268, 0.108).rotateZ(e * 0.1)), ball(0.017, 0.019, 0.017, 0, 0.267, 0.118, 16)]), solidMat("#c8322a", 0, 0.6, 5), x, z);
  c.ground(1.2, 2.6, x, z);
}
