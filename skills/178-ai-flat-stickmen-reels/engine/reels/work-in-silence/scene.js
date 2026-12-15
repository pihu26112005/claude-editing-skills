// "Built in Silence": a kid told he will be a nobody answers with work. 9 places, a whip cut on every bar of the 84 bpm beat, typed speech captions, no narration.
// Same structure and timing as the reference Short; own drawings, own set dressing, own wording.
import { World, THREE, V, U, clamp, lerp, ease, rng, toon, Kit, P, cam, aim, whip } from '/tpl/lib/world.js';
import { Person, walk, stand, INK } from '/tpl/lib/figure.js';
import * as H from '/tpl/lib/hud.js';
import * as SE from '/tpl/lib/sets.js';
import { build } from '/tpl/reels/work-in-silence/places.js';

const osc = (t, f, p = 0) => Math.sin(t * f * 6.283 + p), ramp = (u, a, b) => ease((u - a) / (b - a));
export default async function ({ w, h }) {
  await H.loadFont();
  const W = new World(w, h), st = W.st, PP = {}, person = (n, o) => PP[n] ??= new Person(st, o), PL = build(W);
  const hide = () => { for (const o of st.over.children) o.visible = false; };
  // ---- the cast (hair and clothes drawn on the tube body)
  const glasses = (g, r) => { g.lineWidth = r * .09; g.strokeStyle = INK; g.beginPath(); g.arc(r * .55, r * .05, r * .26, 0, 7); g.fillStyle = 'rgba(200,230,255,.55)'; g.fill(); g.stroke(); g.beginPath(); g.moveTo(r * .29, r * .08); g.lineTo(-r * .3, r * .2); g.stroke(); };
  const teacherHair = (g, r) => { const B = [[-.95, .05, .34], [-.8, .45, .3], [-.85, -.35, .3], [-.45, .78, .26], [-.6, -.62, .22], [.05, .9, .2]]; g.fillStyle = INK; for (const [a, b, q] of B) { g.beginPath(); g.arc(a * r, b * r, q * r + .0135, 0, 7); g.fill(); } g.fillStyle = '#eef0f5'; for (const [a, b, q] of B) { g.beginPath(); g.arc(a * r, b * r, q * r, 0, 7); g.fill(); } glasses(g, r); g.beginPath(); g.moveTo(r * .45, -r * .42); g.quadraticCurveTo(r * .8, -r * .62, r * 1.0, -r * .3); g.lineWidth = r * .17; g.lineCap = 'round'; g.strokeStyle = INK; g.stroke(); g.lineWidth = r * .1; g.strokeStyle = '#e6e8ee'; g.stroke(); };
  const vest = (c) => (g, nk, mid, hip) => { g.save(); g.beginPath(); g.moveTo(nk[0] - .03, nk[1] - .04); g.quadraticCurveTo(mid[0] - .02, mid[1], hip[0] - .02, hip[1] + .12); g.lineTo(hip[0] + .05, hip[1] + .12); g.quadraticCurveTo(mid[0] + .07, mid[1], nk[0] + .05, nk[1] - .06); g.closePath(); g.fillStyle = c; g.fill(); g.lineWidth = .012; g.strokeStyle = INK; g.stroke(); g.restore(); };
  const tie = (c) => (g, nk, mid) => { g.beginPath(); g.moveTo(nk[0] + .02, nk[1] - .03); g.lineTo(mid[0] + .05, mid[1] - .02); g.lineTo(mid[0] + .01, mid[1] - .07); g.lineTo(nk[0] - .01, nk[1] - .04); g.closePath(); g.fillStyle = c; g.fill(); g.lineWidth = .01; g.strokeStyle = INK; g.stroke(); };
  const buns = (c) => (g, r) => { g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = r * .08; g.beginPath(); g.arc(-r * .2, r * .2, r * 1.02, 1.2, 4.0); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.arc(-r * .95, r * .75, r * .42, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(-r * .5, r * .55, r * .12, r * .08, .5, 0, 7); g.fillStyle = '#ffe14a'; g.fill(); };
  const hardhat = (c) => (g, r) => { g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = r * .08; g.beginPath(); g.arc(0, r * .2, r * 1.0, -.15, Math.PI + .15, false); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.roundRect(-r * 1.1, r * .08, r * 2.45, r * .2, r * .08); g.fill(); g.stroke(); };
  const cap = (c) => (g, r) => { g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = r * .08; g.beginPath(); g.arc(0, r * .25, r * .98, -.1, Math.PI + .1, false); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.roundRect(r * .3, r * .2, r * 1.0, r * .16, r * .06); g.fill(); g.stroke(); };
  const umbrella = (g, hd) => { g.save(); g.translate(hd[0], hd[1]); g.lineWidth = .02; g.strokeStyle = INK; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, .7); g.stroke(); g.beginPath(); g.arc(0, .7, .55, 0, Math.PI); g.closePath(); g.fillStyle = '#1b1c25'; g.fill(); g.stroke(); g.restore(); };
  const phone = (g, hd) => { g.save(); g.translate(hd[0], hd[1] + .06); g.fillStyle = '#1a1a22'; g.fillRect(-.04, -.07, .08, .14); g.fillStyle = '#cfe6ff'; g.fillRect(-.03, -.055, .06, .11); g.restore(); };
  const cash = (g, hd) => { g.save(); g.translate(hd[0], hd[1]); g.rotate(.2); g.fillStyle = '#5fb356'; g.fillRect(-.09, -.035, .18, .07); g.lineWidth = .01; g.strokeStyle = INK; g.strokeRect(-.09, -.035, .18, .07); g.fillStyle = '#d7f0c4'; g.beginPath(); g.arc(0, 0, .02, 0, 7); g.fill(); g.restore(); };
  const clip = (g, hd) => { g.save(); g.translate(hd[0] + .04, hd[1] + .04); g.rotate(-.2); g.fillStyle = '#8a5a2c'; g.fillRect(-.09, -.12, .18, .24); g.fillStyle = '#f4f1e6'; g.fillRect(-.075, -.1, .15, .19); g.strokeStyle = '#7a7a88'; g.lineWidth = .008; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-.06, .05 - i * .04); g.lineTo(.06, .05 - i * .04); g.stroke(); } g.lineWidth = .01; g.strokeStyle = INK; g.strokeRect(-.09, -.12, .18, .24); g.restore(); };
  const CAST = { glasses, teacherHair, vest, tie, buns, hardhat, cap, umbrella, phone, cash, clip };
  const K = { W, st, person, PL, CAST, osc, ramp, walk, stand };

  const shots = (await import('/tpl/reels/work-in-silence/shots.js')).shots(K), T = shots.map((s) => s.t), duration = 41.1;
  const draw = (t) => { let i = 0; while (i < T.length - 1 && t >= T[i + 1] - 1e-4) i++; const s = shots[i], u = t - s.t, L = (T[i + 1] ?? duration) - s.t;
    hide(); W.noPoints(); U.uTime.value = t; s.set(); const c = cam(s.cam, u), wp = whip(u, L, { first: i === 0 || s.noIn, last: i === shots.length - 1 || s.noOut, ...(s.whip ?? {}) });
    aim(st.camera, window.CAMOVR ?? { ...c, yaw: (c.yaw ?? 0) + wp.yaw }); W.focus(c.focus ?? 8, c.ap ?? 0);
    const e = s.env(u); e.grade = { ...e.grade, mb: wp.mb.map((x) => x * w / 1080), wipe: wp.wipe, wdir: wp.wdir }; if (t < .35) e.grade.black = 1 - ease(t / .35); if (t > duration - .6) e.grade.black = ease((t - (duration - .6)) / .55);
    s.draw(u); W.env(e); const g = st.hg; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); s.hud?.(g, u, t); const vis = 1 - ease((Math.max(wp.wipe, -1) - .2) / .5); if (vis < 1) { g.globalCompositeOperation = 'destination-in'; g.fillStyle = `rgba(0,0,0,${vis})`; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; } st.render(); };
  return { duration, draw, shots: T };
}
