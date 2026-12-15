// Tube people: big, faceless 2D stick figures with thick round limbs and a dark outline, drawn on a camera-facing card in the 3D world.
// Card units are metres, origin on the ground between the feet, y up, drawn facing right (flip: -1 faces left).
// Proportions (scale 1): 1.38 m tall, head 0.30 m wide (1/4.6 of the height), limbs 0.10 m thick (1/3 of the head), outline 0.0135 m. Adults at card scale ~1.1, kids ~.95.
import { THREE, V, clamp, lerp, cardMat } from './look.js';
export const INK = '#16151c';
// hero = white, crowd = cool grey. [fill, shade, far-limb fill, far-limb shade]
export const SKIN = { hero: ['#fbfbfd', '#cfd0db', '#e4e5ec', '#b9bac8'], grey: ['#bfc2cd', '#9a9dae', '#a9acb9', '#878a9c'], dark: ['#8d90a0', '#6f7284', '#7b7e8e', '#5f6274'], ghost: ['#d9dbe4', '#b8bac8', '#c6c8d3', '#a5a7b6'] };
export const R = { head: .15, W: .102, T: .118, O: .0135, thigh: .335, shin: .325, upper: .245, fore: .235, torso: .40, hip: .625 };

export function ik(a, b, l1, l2, bend) { let dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1e-6; const m = (l1 + l2) * .999; if (L > m) { b = [a[0] + dx * m / L, a[1] + dy * m / L]; L = m; dx = b[0] - a[0]; dy = b[1] - a[1]; } const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), y = Math.sqrt(Math.max(0, l1 * l1 - x * x)) * bend; return [a, [a[0] + dx / L * x - dy / L * y, a[1] + dy / L * x + dx / L * y], b]; }
const path = (g, P) => { g.beginPath(); g.moveTo(...P[0]); if (P.length === 3 && P.q) g.quadraticCurveTo(...P[1], ...P[2]); else for (let i = 1; i < P.length; i++) g.lineTo(...P[i]); };
const stroke = (g, P, w, c) => { path(g, P); g.lineWidth = w; g.strokeStyle = c; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
// one tube: outline, shade, then the lit fill pushed a little towards the light (upper left of the figure)
const ink = (g, P, w) => stroke(g, P, w + 2 * R.O, INK);
const fill = (g, P, w, c, s) => { stroke(g, P, w, s); g.save(); g.translate(-w * .13, w * .07); stroke(g, P, w * .74, c); g.restore(); };

// pose p: {hip:[x,y], lean, bend, head: tilt, nod: [dx,dy], feet:[[x,y],[x,y]], knees:[±1,±1], hands:[[x,y],[x,y]] (null = hang), elbows:[±1,±1], skin, size,
//          hair(g, r, p), behind(g, r, p) (drawn behind the head), hold: [fn(g, hand), fn(g, hand)], shadow: 0..1, legs: [[pts],[pts]] free legs}
export function tube(g, p) {
  const S = SKIN[p.skin ?? 'hero'], k = p.size ?? 1, hip = p.hip ?? [0, R.hip * k], lean = p.lean ?? 0, W = R.W * (p.thick ?? 1), TW = R.T * (p.thick ?? 1);
  const feet = p.feet ?? [[-.09, 0], [.09, 0]], knees = p.knees ?? [1, 1], el = p.elbows ?? [-1, -1];
  if ((p.shadow ?? .5) > 0) { g.save(); g.translate((feet[0][0] + feet[1][0]) / 2, Math.min(feet[0][1], feet[1][1]) - .01); g.scale(1, .16); const q = g.createRadialGradient(0, 0, 0, 0, 0, .42 * k); q.addColorStop(0, `rgba(10,8,20,${.55 * (p.shadow ?? .5)})`); q.addColorStop(1, 'rgba(10,8,20,0)'); g.fillStyle = q; g.fillRect(-.5, -.5, 1, 1); g.restore(); }
  // spine: hip -> neck, bent by `bend` (+ = hunched forward)
  const tl = R.torso * k, nk = [hip[0] + Math.sin(lean) * tl, hip[1] + Math.cos(lean) * tl], b = p.bend ?? 0, mid = [(hip[0] + nk[0]) / 2 + Math.cos(lean) * b * .12 * k, (hip[1] + nk[1]) / 2 - Math.sin(lean) * b * .12 * k];
  const torso = [hip, mid, nk]; torso.q = true; const ang = (P) => Math.atan2(P[2][0] - P[1][0], P[2][1] - P[1][1]);
  const sh = [lerp(nk[0], mid[0], .14), lerp(nk[1], mid[1], .14)];
  const leg = (i) => p.legs?.[i] ?? (() => { const f = feet[i]; return ik([hip[0], hip[1]], [f[0], f[1] + W * .45], R.thigh * k, R.shin * k, knees[i]); })();
  const arm = (i) => { const h = p.hands?.[i] ?? [sh[0] + (i ? .05 : -.03) + Math.sin(lean) * .5 * k, sh[1] - .44 * k]; return ik(sh, h, R.upper * k, R.fore * k, el[i]); };
  const hd = ang(torso) + (p.head ?? 0), hc = [nk[0] + Math.sin(hd) * (R.head * k + .035 * k) + (p.nod?.[0] ?? 0), nk[1] + Math.cos(hd) * (R.head * k + .035 * k) + (p.nod?.[1] ?? 0)];
  const L0 = leg(0), L1 = leg(1), A0 = arm(0), A1 = arm(1);
  // far side: darker, drawn first
  ink(g, A0, W); fill(g, A0, W, S[2], S[3]); if (p.hold?.[0]) p.hold[0](g, A0[2]);
  ink(g, L0, W); fill(g, L0, W, S[2], S[3]);
  if (p.behind) { g.save(); g.translate(...hc); g.rotate(-hd); p.behind(g, R.head * k, p); g.restore(); }
  // body and near leg share one outline (no line at the hip)
  ink(g, torso, TW); ink(g, L1, W); fill(g, torso, TW, S[0], S[1]); fill(g, L1, W, S[0], S[1]);
  // head
  g.beginPath(); g.arc(...hc, R.head * k + R.O, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(...hc, R.head * k, 0, 7); g.fillStyle = S[1]; g.fill(); g.beginPath(); g.arc(hc[0] - R.head * k * .07, hc[1] + R.head * k * .05, R.head * k * .9, 0, 7); g.fillStyle = S[0]; g.fill();
  if (p.hair) { g.save(); g.translate(...hc); g.rotate(-hd); p.hair(g, R.head * k, p); g.restore(); }
  if (p.chest) p.chest(g, nk, mid, hip, k);
  ink(g, A1, W); fill(g, A1, W, S[0], S[1]); if (p.hold?.[1]) p.hold[1](g, A1[2]);
  return { hc, nk, sh, hands: [A0[2], A1[2]] };
}

// ---- pose helpers (all in card metres, facing right)
export const stand = (o = {}) => ({ feet: [[-.09, 0], [.10, 0]], knees: [1, 1], ...o });
// walk cycle: ph in cycles, stride in metres. Returns feet, hip bob, swinging hands
export function walk(ph, { stride = .22, k = 1, arms = true } = {}) { const a = ph * 6.283, c = Math.cos(a), s = Math.sin(a), lift = (v) => Math.max(0, v) * .10 * k;
  return { hip: [0, .61 * k + .02 * Math.abs(Math.cos(a)) * k], feet: [[-stride * c, lift(s)], [stride * c, lift(-s)]], knees: [1, 1], lean: .06, ...(arms ? { hands: [[.16 * c * k + .02, .30 * k], [-.16 * c * k + .02, .30 * k]], elbows: [-1, -1] } : {}) }; }
export function sit(o = {}) { return { hip: [-.02, .50], lean: .05, legs: null, feet: [[.30, 0], [.36, 0]], knees: [1, 1], ...o }; }

export class Person { // a card w x h metres, ppm pixels per metre, drawn by `draw`
  constructor(stage, { w = 2.6, h = 2.7, ppm = 520, x0 = -1.3, y0 = -.12, draw = tube } = {}) { this.o = { w, h, ppm, x0, y0, draw }; this.c = document.createElement('canvas'); this.c.width = w * ppm; this.c.height = h * ppm; this.g = this.c.getContext('2d'); this.t = new THREE.CanvasTexture(this.c); this.t.premultiplyAlpha = true; this.t.colorSpace = THREE.NoColorSpace; this.t.anisotropy = 4; const g = new THREE.PlaneGeometry(w, h); g.translate(x0 + w / 2, y0 + h / 2, 0); this.m = new THREE.Mesh(g, cardMat(stage.over.userData.info, this.t)); this.m.frustumCulled = false; this.m.visible = false; stage.over.add(this.m); this.stage = stage; }
  show(pos, pose, { tilt = .3, bias = 0, light = '#ffffff', scale = 1, op = 1 } = {}) { const { ppm, x0, y0, h, draw } = this.o, g = this.g, f = pose.flip ?? 1; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.c.width, this.c.height); g.setTransform(ppm * f, 0, 0, -ppm, (f > 0 ? -x0 : x0 + this.o.w) * ppm, (h + y0) * ppm); this.out = draw(g, pose); this.t.needsUpdate = true; const c = this.stage.camera.position, m = this.m; m.visible = true; m.position.copy(pos); const d = c.clone().sub(pos); m.rotation.set(-Math.atan2(d.y - 1.0 * scale, Math.hypot(d.x, d.z)) * tilt, Math.atan2(d.x, d.z), 0, 'YXZ'); m.scale.setScalar(scale); m.renderOrder = -d.length(); m.material.uniforms.bias.value = bias; m.material.uniforms.op.value = op; m.material.uniforms.col.value.set(light); m.updateMatrixWorld(); return this; }
  hide() { this.m.visible = false; }
}
