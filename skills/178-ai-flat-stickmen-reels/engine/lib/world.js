// World for this style: the toon stage (look.js), shared materials, camera keys, glows, sets that swap per shot, and the shot clock with whip transitions.
// cam() and aim() are the same as templates/2d-stickmen-in-3d/lib/world.js.
import { THREE, V, U, clamp, lerp, ease, hex, rng, toon, Stage, Sky, cardMat } from './look.js';
import { Kit, mat4 } from './kit.js';
import * as P from './paint.js';
export { THREE, V, U, clamp, lerp, ease, hex, rng, toon, Kit, mat4, P };

// camera keys [[t, {p: [x, y, z], yaw, pitch, f, roll, focus, ap}], ...] joined by smooth Hermite curves. yaw 0 = along -z, + = right; pitch + = down; degrees
export function cam(keys, t) { const K = Object.keys(keys[0][1]), flat = (o) => K.flatMap((k) => o[k]), T = keys.map((k) => k[0]), D = keys.map((k) => flat({ ...keys[0][1], ...k[1] })), n = T.length; let i = 0; while (i < n - 2 && t > T[i + 1]) i++; if (n === 1) i = -1; const out = D[0].map((_, c) => { if (i < 0) return D[0][c]; const m = (j) => j <= 0 || j >= n - 1 ? (n > 2 || keys.drift ? (D[clamp(j + 1, 0, n - 1)][c] - D[clamp(j - 1, 0, n - 1)][c]) / (T[clamp(j + 1, 0, n - 1)] - T[clamp(j - 1, 0, n - 1)]) * (keys.drift ? 1 : .25) : 0) : (D[j + 1][c] - D[j - 1][c]) / (T[j + 1] - T[j - 1]); const h = T[i + 1] - T[i], u = clamp((t - T[i]) / h), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * D[i][c] + (u3 - 2 * u2 + u) * h * m(i) + (-2 * u3 + 3 * u2) * D[i + 1][c] + (u3 - u2) * h * m(i + 1); }); const o = {}; let j = 0; for (const k of K) { if (Array.isArray(keys[0][1][k])) { o[k] = out.slice(j, j + keys[0][1][k].length); j += o[k].length; } else o[k] = out[j++]; } return o; }
export function aim(camera, c) { const r = Math.PI / 180; camera.fov = c.f ?? 50; camera.position.set(...c.p); camera.rotation.set(-(c.pitch ?? 0) * r, -(c.yaw ?? 0) * r, -(c.roll ?? 0) * r, 'YXZ'); camera.updateProjectionMatrix(); camera.updateMatrixWorld(true); }

export const glowTex = () => P.tex(P.canvas(256, 256, (g) => { const q = g.createRadialGradient(128, 128, 0, 128, 128, 128); for (const [k, a] of [[0, 1], [.08, .85], [.2, .42], [.45, .13], [1, 0]]) q.addColorStop(k, `rgba(${Math.round(255 * a)},${Math.round(255 * a)},${Math.round(255 * a)},1)`); g.fillStyle = q; g.fillRect(0, 0, 256, 256); }), { rep: false });
export class Glow { constructor(stage, t, color = '#ffffff') { this.m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), cardMat(stage.over.userData.info, t, { add: 1, bias: .25 })); this.m.material.uniforms.col.value.set(color); this.m.frustumCulled = false; this.m.renderOrder = 50; this.m.visible = false; stage.over.add(this.m); this.s = stage; } at(p, size, op = 1, bias = .25) { this.m.visible = op > .003; this.m.position.copy(p); this.m.quaternion.copy(this.s.camera.quaternion); this.m.scale.setScalar(size); this.m.material.uniforms.op.value = op; this.m.material.uniforms.bias.value = bias; return this; } }

export class World {
  constructor(w, h) { this.st = new Stage(w, h); this.st.hudOn = true; this.sky = new Sky(P.clouds()); this.st.scene.add(this.sky.mesh); const g = P.grunge(); U.uGrunge.value = g;
    this.M = { paint: toon({ grunge: .35, gscale: .6 }), plain: toon({}), soft: toon({ soft: 1 }), lamp: toon({ unlit: 1, ink: 0 }), glow: toon({ unlit: .85 }), two: toon({ side: THREE.DoubleSide }), noink: toon({ ink: 0 }), dusty: toon({ grunge: .5, gscale: .9 }) };
    this.sets = {}; this.glowT = glowTex(); this.G = {}; }
  mat(name, o) { return this.M[name] ??= toon(o); }
  glow(n, c) { return this.G[n] ??= new Glow(this.st, this.glowT, c); }
  set(name, build) { if (!this.sets[name]) { const g = new THREE.Group(); this.sets[name] = g; build(g); this.st.scene.add(g); } for (const k in this.sets) this.sets[k].visible = k === name; return this.sets[name]; }
  // env: { sun: [x,y,z] towards the light, at, rad, sunC, shade, haze, hazeD, hazeMax, sky: {...} | null (black), grade: {...}, ink }
  env(e) { const s = this.st; s.light(e.sun ?? [-.4, 1, .6], e.at ?? V(0, 0, 0), e.rad ?? 12); const C = (u, v, d) => Array.isArray(v) ? u.value.setRGB(...v) : u.value.set(v ?? d); C(U.uSun, e.sunC, '#ffffff'); C(U.uShade, e.shade, '#8a86a0'); U.uHaze.value.set(e.haze ?? '#000000'); U.uHazeD.value = e.hazeD ?? 2500; U.uHazeMax.value = e.hazeMax ?? 0;
    this.sky.mesh.visible = !!e.sky; if (e.sky) this.sky.set(e.sky); const g = s.grade.uniforms, q = { vig: .5, sat: 1.05, con: 1.04, lift: 0, tint: '#ffffff', flash: 0, sharp: .3, bot: 1, top: 0, black: 0, wipe: -9, wdir: 1, ...e.grade }; for (const k in q) if (k === 'tint') g.tint.value.set(q.tint); else if (k in g && k !== 'mb') g[k].value = q[k]; g.mb.value.set(...(e.grade?.mb ?? [0, 0])); s.ink.uniforms.fade.value = e.inkFade ?? 45; s.ink.uniforms.inkA.value = e.ink ?? 1; s.ink.uniforms.wd.value = (e.inkW ?? 1.5) * s.h / 1920; }
  focus(d, ap) { this.st.ink.uniforms.focus.value = d; this.st.ink.uniforms.ap.value = ap; }
  point(i, p, c, r) { U.uPt.value[i].copy(p); U.uPc.value[i].set(c); U.uPr.value[i] = r; }
  noPoints() { for (const i of [0, 1]) this.point(i, V(0, -999, 0), '#000000', 1); }
}

// Whip transition, the signature cut of this style: the camera swings sideways with motion blur, a dark wall sweeps across, ~0.1 s of black,
// then the next shot whips in from the same direction and settles. Returns {yaw, mb, wipe} to add for u seconds into a shot of length L.
export function whip(u, L, { out = .42, inn = .38, yaw = 16, blur = 140, dir = 1, first = false, last = false } = {}) {
  let y = 0, b = 0, w = -9, wd = dir;
  if (!last && u > L - out) { const k = clamp((u - (L - out)) / out); y += dir * yaw * k * k * k; b = Math.max(b, blur * k * k); w = lerp(-.15, 1.15, ease(clamp((k - .45) / .55))); }
  if (!first && u < inn) { const k = clamp(u / inn), r = 1 - k; y -= dir * yaw * r * r * r; b = Math.max(b, blur * r * r); w = lerp(1.15, -.15, ease(clamp(k / .45))); wd = -dir; }
  return { yaw: y, mb: [b * dir, 0], wipe: w, wdir: wd };
}
