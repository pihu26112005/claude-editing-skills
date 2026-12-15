// The flat 2D layer on top of the picture: typed speech captions, rain, confetti, photo flashes. Drawn on stage.hud (a canvas the size of the frame) every frame.
import { THREE, clamp, lerp, ease, rng } from './look.js';
export const FONT = 'Barlow Condensed';
export async function loadFont() { const f = new FontFace(FONT, 'url(/tpl/fonts/BarlowCondensed-Bold.ttf)', { weight: '700' }); await f.load(); document.fonts.add(f); }
export const RED = '#ff2a2f', GOLD = '#ffc531', WHITE = '#ffffff';

// world point -> pixel on the frame
export function toScreen(camera, p, w, h) { const v = p.clone().project(camera); return [(v.x * .5 + .5) * w, (-v.y * .5 + .5) * h, v.z < 1]; }

// One speech caption. c = {t0, t1, text: 'WHAT DO YOU|WANT TO BE?' ('|' = new line, *word* = red, _word_ = gold), size (px at 1080 wide), cps (letters a second), at: [x, y] pixels (centre of the block)}
export function caption(g, t, c, W) {
  if (t < c.t0 || t > c.t1 + .35) return; const s = W / 1080, size = (c.size ?? 50) * s, cps = c.cps ?? 30, n = Math.floor((t - c.t0) * cps), out = clamp((t - c.t1) / .3), a = 1 - out;
  const lines = c.text.split('|').map((l) => l.split(' ').map((w) => ({ w: w.replace(/[*_]/g, ''), col: /^\*/.test(w) ? RED : /^_/.test(w) ? GOLD : WHITE })));
  g.save(); g.font = `700 ${size}px "${FONT}"`; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.globalAlpha = a; const lh = size * 1.02, sp = size * .26; let k = 0;
  const y0 = c.at[1] - (lines.length - 1) * lh / 2 + size * .36, mw = Math.max(...lines.map((L) => L.reduce((x, o) => x + g.measureText(o.w).width, 0) + sp * (L.length - 1))), cx = clamp(c.at[0], mw / 2 + 50 * s, W - mw / 2 - 50 * s);
  lines.forEach((L, i) => { const ws = L.map((o) => g.measureText(o.w).width), tw = ws.reduce((x, y) => x + y, 0) + sp * (L.length - 1); let x = cx - tw / 2 + (c.dx ?? 0) * out * 40 * s; const y = y0 + i * lh;
    L.forEach((o, j) => { const shown = o.w.slice(0, clamp(n - k, 0, o.w.length)); k += o.w.length + 1; if (shown) { g.lineWidth = size * .16; g.strokeStyle = 'rgba(12,10,18,.88)'; g.strokeText(shown, x, y + size * .05); g.fillStyle = o.col; g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = size * .25; g.fillText(shown, x, y); g.shadowBlur = 0; } x += ws[j] + sp; }); });
  g.restore();
}
// small floating laugh text: "HA" pairs that pop and drift up
export function laugh(g, t, t0, t1, at, W, seed = 1) { if (t < t0 || t > t1) return; const s = W / 1080, R = rng(seed); g.save(); g.font = `700 ${34 * s}px "${FONT}"`; g.fillStyle = '#ffffff'; g.lineWidth = 6 * s; g.strokeStyle = 'rgba(12,10,18,.85)';
  for (let i = 0; i < 6; i++) { const b = t0 + i * .28 + R() * .1, k = (t - b) / .9; if (k < 0 || k > 1) continue; g.globalAlpha = Math.min(1, k * 5) * (1 - k); const x = at[0] + (R() - .5) * 110 * s, y = at[1] - k * 50 * s - i % 2 * 30 * s; g.strokeText('HA', x, y); g.fillText('HA', x, y); } g.restore(); }

// rain streaks over the whole frame (amount 0..1)
export function rain(g, t, W, H, amt = 1, wind = .18) { const R = rng(9), s = W / 1080; g.save(); g.lineCap = 'round';
  for (let i = 0; i < 520 * amt; i++) { const z = .35 + R() * .65, sp = 2600 * z * s, len = (40 + 70 * z) * s, x0 = R() * W * 1.3 - W * .15, y = ((R() * H + t * sp) % (H + len * 2)) - len, x = x0 + (y / H) * wind * H; g.strokeStyle = `rgba(200,214,240,${.10 + .28 * z})`; g.lineWidth = (1 + 2.2 * z) * s; g.beginPath(); g.moveTo(x, y); g.lineTo(x + wind * len, y + len); g.stroke(); }
  g.restore(); }
// confetti falling and spinning (k = 0..1 density)
export function confetti(g, t, t0, W, H, k = 1) { if (t < t0) return; const R = rng(21), s = W / 1080, u = t - t0, cols = ['#ffd23a', '#f4b81c', '#ffffff', '#e8394a', '#dcdce6', '#ffe58a'];
  g.save(); for (let i = 0; i < 260 * k; i++) { const b = R() * 3, z = .4 + R() * .6, x = R() * W + Math.sin(u * (1 + R() * 2) + i) * 30 * s, vy = (200 + 300 * z) * s, y = -40 * s + (((u - b * .8) * vy) % (H + 80 * s)), sp = u * (3 + R() * 6) + R() * 6; if (u < b * .8) continue; g.save(); g.translate(x, y); g.rotate(sp); g.scale(1, Math.cos(sp * 1.3)); g.fillStyle = cols[i % cols.length]; g.globalAlpha = .9; g.fillRect(-9 * z * s, -3.5 * z * s, 18 * z * s, 7 * z * s); g.restore(); }
  g.restore(); }
// photo flashes: bright star bursts at random spots for the paparazzi crowd
export function flashes(g, t, W, H, rate = 2.2, seed = 4, box = [0, .35, 1, .75]) { const s = W / 1080; g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 40; i++) { const R = rng(seed + i * 7), b = i / rate + R() * .3, k = (t - b) / .22; if (k < 0 || k > 1) continue; const x = lerp(box[0], box[2], R()) * W, y = lerp(box[1], box[3], R()) * H, a = (1 - k) * (k < .15 ? k / .15 : 1), r = 120 * s;
    const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(255,255,255,${a})`); q.addColorStop(.12, `rgba(255,250,235,${a * .8})`); q.addColorStop(1, 'rgba(255,250,235,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    g.strokeStyle = `rgba(255,255,255,${a * .8})`; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(x - r * .7, y); g.lineTo(x + r * .7, y); g.moveTo(x, y - r * .5); g.lineTo(x, y + r * .5); g.stroke(); }
  g.restore(); }
