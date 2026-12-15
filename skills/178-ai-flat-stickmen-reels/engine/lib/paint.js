// Hand-painted textures drawn on canvas: stones with ink outlines and facets, dirt, red desert, wagon panels, steel grunge, sleepers, ore, clouds, hills, trees.
import { THREE, rng, lerp, clamp } from './look.js';
export function canvas(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
export function tex(c, { rep = true, pm = false, ani = 16 } = {}) { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = rep ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.anisotropy = ani; t.premultiplyAlpha = pm; t.colorSpace = THREE.NoColorSpace; return t; }
const H2 = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
export const mixc = (a, b, k) => { const A = H2(a), B = H2(b); return '#' + A.map((x, i) => Math.round(clamp(lerp(x, B[i], k), 0, 255)).toString(16).padStart(2, '0')).join(''); };
const shade = (c, k) => k < 0 ? mixc(c, '#000000', -k) : mixc(c, '#ffffff', k);
// draw f at (x, y) and again across the borders, so the tile repeats without a seam
function wrap(g, w, h, x, y, r, f) { for (const dx of [0, -w, w]) for (const dy of [0, -h, h]) if (x + dx > -r && x + dx < w + r && y + dy > -r && y + dy < h + r) { g.save(); g.translate(x + dx, y + dy); f(); g.restore(); } }
function poly(g, P) { g.beginPath(); P.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); }
function stone(g, R, r, col, { line = 1, a = 1, facets = true } = {}) {
  const n = 6 + Math.floor(R() * 3), el = .62 + R() * .38, rot = R() * 6.28, P = []; for (let i = 0; i < n; i++) { const t = i / n * 6.283 + R() * .5, q = r * (.78 + R() * .3); const x = Math.cos(t) * q, y = Math.sin(t) * q * el; P.push([x * Math.cos(rot) - y * Math.sin(rot), x * Math.sin(rot) + y * Math.cos(rot)]); }
  g.globalAlpha = a; poly(g, P); g.fillStyle = col; g.fill();
  if (facets) { g.save(); poly(g, P); g.clip(); const c = [(R() - .5) * r * .5, (R() - .5) * r * .5]; for (let i = 0; i < n; i++) { const a1 = P[i], b1 = P[(i + 1) % n], ny = (a1[1] + b1[1]) / 2 / r, nx = (a1[0] + b1[0]) / 2 / r; const k = -ny * .13 - nx * .06 + (R() - .5) * .08; poly(g, [a1, b1, c]); g.fillStyle = k > 0 ? `rgba(255,250,235,${k * 1.3})` : `rgba(30,15,45,${-k * 1.9})`; g.fill(); } g.restore(); }
  if (line) { poly(g, P); g.lineWidth = line; g.strokeStyle = 'rgba(26,14,30,.85)'; g.lineJoin = 'round'; g.stroke(); } g.globalAlpha = 1;
}
function scatter(g, w, h, R, n, r0, r1, cols, o = {}) { for (let i = 0; i < n; i++) { const r = lerp(r0, r1, R() ** (o.pow ?? 1.6)), c = cols[Math.floor(R() * cols.length)], s = Math.floor(R() * 1e9); wrap(g, w, h, R() * w, R() * h, r * 1.5, () => stone(g, rng(s), r, c, o)); } }
// blotches of colour with soft edges
function blots(g, w, h, R, n, r0, r1, cols, a) { for (let i = 0; i < n; i++) { const r = lerp(r0, r1, R()), c = cols[Math.floor(R() * cols.length)], k = .5 + R() * .5, x = R() * w, y = R() * h, sx = .6 + R() * .9; wrap(g, w, h, x, y, r * 1.6, () => { g.scale(sx, 1 / sx); const q = g.createRadialGradient(0, 0, 0, 0, 0, r); const [p, l, m] = H2(c); q.addColorStop(0, `rgba(${p},${l},${m},${a * k})`); q.addColorStop(1, `rgba(${p},${l},${m},0)`); g.fillStyle = q; g.fillRect(-r, -r, 2 * r, 2 * r); }); } }

// crushed-rock ballast, tile = about 2.4 m
export function ballast(cool = 0) { const R = rng(11); return tex(canvas(2048, 2048, (g, w, h) => {
  g.fillStyle = '#6a5a5e'; g.fillRect(0, 0, w, h); blots(g, w, h, R, 60, 120, 380, ['#93645a', '#74666e', '#80686a'], .5);
  scatter(g, w, h, R, 9000, 9, 22, ['#7d6f76', '#8a7b7e', '#96857f', '#9c7466', '#746a78', '#a39284'], { line: 1.0, a: .9 });
  blots(g, w, h, R, 26, 120, 320, ['#a04a30', '#8c4434'], .20);
  scatter(g, w, h, R, 2600, 18, 34, ['#a0948f', '#b0a295', '#bfb09d', '#958a92', '#ab8a7a'], { line: 1.5 });
  scatter(g, w, h, R, 620, 26, 46, ['#cdbfaa', '#bfb1a3', '#d8c9b0', '#b1a5a6'], { line: 2, pow: 2 });
})); }
export function dirt() { const R = rng(12); return tex(canvas(1024, 1024, (g, w, h) => {
  g.fillStyle = '#9e7668'; g.fillRect(0, 0, w, h); blots(g, w, h, R, 70, 60, 240, ['#b28876', '#8c6258', '#a47a6a', '#b89480'], .5);
  for (let i = 0; i < 5000; i++) { const x = R() * w, y = R() * h; g.fillStyle = R() < .5 ? 'rgba(80,42,40,.28)' : 'rgba(226,180,150,.25)'; g.fillRect(x, y, 2 + R() * 3, 1.5); }
  scatter(g, w, h, R, 620, 2.5, 8, ['#6b4640', '#54383c', '#c9b29c', '#d9c8b2', '#8d6a5e', '#7b3c30'], { line: 1, facets: false });
})); }
// red desert floor. Two scales are mixed in the material, this is the near one (tile about 9 m)
export function desert() { const R = rng(13); return tex(canvas(2048, 2048, (g, w, h) => {
  g.fillStyle = '#b85e32'; g.fillRect(0, 0, w, h); blots(g, w, h, R, 160, 80, 420, ['#cc7440', '#a24c2e', '#c2683a', '#ac5634', '#d08448'], .5);
  for (let i = 0; i < 9000; i++) { const x = R() * w, y = R() * h, l = 4 + R() * 18; g.fillStyle = R() < .55 ? 'rgba(110,34,18,.22)' : 'rgba(240,140,70,.18)'; g.fillRect(x, y, l, 1.6); }
  for (let i = 0; i < 420; i++) { const x = R() * w, y = R() * h, r = 6 + R() ** 1.5 * 30; wrap(g, w, h, x, y, r * 2, () => { g.beginPath(); g.ellipse(0, 0, r, r * .5, 0, 0, 7); g.fillStyle = `rgba(${R() < .7 ? '222,166,78' : '170,146,62'},${.45 + R() * .45})`; g.fill(); }); }
  scatter(g, w, h, R, 420, 3, 12, ['#7c2c1a', '#e0a070', '#8f3a22', '#c98a62', '#5f2420'], { line: 1.3 });
})); }
export function farGround() { const R = rng(14); return tex(canvas(1024, 1024, (g, w, h) => {
  g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); blots(g, w, h, R, 240, 30, 200, ['#b0a070', '#58484a', '#a08878', '#604848', '#c0a880'], .32);
  for (let i = 0; i < 500; i++) { const x = R() * w, y = R() * h, l = 40 + R() * 200; wrap(g, w, h, x, y, l, () => { g.fillStyle = R() < .5 ? 'rgba(50,30,40,.10)' : 'rgba(230,200,150,.10)'; g.beginPath(); g.ellipse(0, 0, l, 2 + R() * 6, 0, 0, 7); g.fill(); }); }
})); }
export function hill() { const R = rng(15); return tex(canvas(1024, 1024, (g, w, h) => {
  g.fillStyle = '#b4602a'; g.fillRect(0, 0, w, h); blots(g, w, h, R, 120, 40, 200, ['#8c4020', '#c87434', '#7a3420', '#d08840'], .4);
  for (let i = 0; i < 15000; i++) { const x = R() * w, y = R() * h; g.strokeStyle = ['rgba(60,26,20,.55)', 'rgba(224,160,84,.5)', 'rgba(110,100,44,.5)'][Math.floor(R() * 3)]; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2 + R() * 4, y - 4 - R() * 7); g.stroke(); }
})); }
// patches of light and dark paint, rust bleeding and scratches; laid over every part in object space (grey = no change)
export function grunge() { const R = rng(16); return tex(canvas(1024, 1024, (g, w, h) => {
  g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 46; i++) { const x = R() * w, y = R() * h, a = 60 + R() * 260, b = 50 + R() * 200, sk = (R() - .5) * 80, c = R() < .5 ? `rgba(255,236,214,${.06 + R() * .15})` : `rgba(40,20,70,${.06 + R() * .20})`; wrap(g, w, h, x, y, 420, () => { poly(g, [[0, 0], [a, sk], [a + sk * .4, b], [sk * .3, b - sk * .4]]); g.fillStyle = c; g.fill(); }); }
  blots(g, w, h, R, 14, 24, 80, ['#c8542c', '#b04028'], .55);
  for (let i = 0; i < 150; i++) { g.fillStyle = `rgba(255,250,240,${.15 + R() * .4})`; g.fillRect(R() * w, R() * h, 3 + R() * 12, 2 + R() * 3); }
  for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(40,20,40,.25)'; g.fillRect(R() * w, R() * h, 2, 10 + R() * 60); }
})); }
// long wagon side, 10 m x 2.7 m, u along the wagon, v up. kind: 'rust' | 'grey'
export function wagonSide(kind, end = false) { const R = rng(kind === 'rust' ? 21 : 22), W = end ? 1024 : 3072, H = 900, N = end ? 3 : 10, P = W / N, rust = kind === 'rust'; return tex(canvas(W, H, (g) => {
  const q = g.createLinearGradient(0, 0, 0, H); for (const [k, c] of rust ? [[0, '#a03a14'], [.5, '#8f2f14'], [1, '#a23c18']] : [[0, '#a9b8c8'], [.55, '#97a7ba'], [1, '#9fafc0']]) q.addColorStop(k, c); g.fillStyle = q; g.fillRect(0, 0, W, H);
  blots(g, W, H, R, 40, 80, 300, rust ? ['#7c2412', '#b4461a', '#8a2a1a'] : ['#8797ac', '#b4c2cf', '#8c9cb4'], .45);
  // dust line: a lighter wavy band over the lower part
  const wave = (x, b, a) => b + a * (Math.sin(x * .0052) + .6 * Math.sin(x * .0118 + 1.3) + .25 * Math.sin(x * .023)); g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 8) g.lineTo(x, wave(x, rust ? H * .70 : H * .77, rust ? 34 : 42)); g.lineTo(W, H); g.closePath(); g.fillStyle = rust ? 'rgba(206,88,42,.62)' : 'rgba(196,120,84,.80)'; g.fill();
  if (!rust) { g.save(); g.clip(); blots(g, W, H, R, 60, 40, 160, ['#a4492c', '#8c3c2c', '#c07a56'], .6); g.restore(); }
  for (let i = 0; i < (rust ? 170 : 90); i++) { const x = R() * W, y = rust ? R() * H * .7 : H * .05, l = 60 + R() * 300, b = 5 + R() * 14, c = rust ? (R() < .5 ? '90,20,14' : '214,96,40') : '168,78,44'; const s = g.createLinearGradient(0, y, 0, y + l); s.addColorStop(0, `rgba(${c},${rust ? .3 : .75})`); s.addColorStop(1, `rgba(${c},0)`); g.fillStyle = s; g.fillRect(x, y, b, l); }
  if (!rust) blots(g, W, H, R, 16, 26, 90, ['#a0421f', '#b8562c'], .55);
  for (let i = 0; i < N; i++) { const x = i * P; g.fillStyle = rust ? 'rgba(60,10,20,.35)' : 'rgba(40,50,90,.30)'; g.fillRect(x, 0, P * .10, H); g.fillStyle = 'rgba(255,220,190,.10)'; g.fillRect(x + P * .86, 0, P * .05, H);
    g.fillStyle = 'rgba(20,8,24,.8)'; g.fillRect(x + P * .5, 0, 2.5, H); const y = H * (.40 + .03 * (i % 3)); g.fillRect(x + P * .1, y, P * .9, 4); g.fillStyle = 'rgba(255,235,215,.35)'; g.fillRect(x + P * .1, y + 4, P * .9, 3);
    for (const [yy, n] of [[H * .955, 5], [H * .045, 5]]) for (let k = 0; k < n; k++) { const X = x + P * (.2 + .72 * k / (n - 1)); g.beginPath(); g.arc(X, yy, 8, 0, 7); g.fillStyle = rust ? 'rgba(50,10,24,.75)' : 'rgba(50,50,84,.75)'; g.fill(); g.beginPath(); g.arc(X - 2, yy - 2.5, 3.2, 0, 7); g.fillStyle = 'rgba(255,225,205,.55)'; g.fill(); } }
}), { rep: true }); }
export function wood() { const R = rng(31); return tex(canvas(512, 512, (g, w, h) => { g.fillStyle = '#9a5040'; g.fillRect(0, 0, w, h); blots(g, w, h, R, 24, 40, 160, ['#b4674c', '#7e3c38', '#a85a42'], .5); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(50,16,24,${.1 + R() * .35})`; g.fillRect(R() * w, R() * h, 60 + R() * 400, 1 + R() * 2.4); } for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(30,10,20,.6)'; g.beginPath(); g.ellipse(R() * w, R() * h, 4 + R() * 5, 2 + R() * 3, 0, 0, 7); g.fill(); } })); }
export function ore() { const R = rng(32); return tex(canvas(1024, 1024, (g, w, h) => { g.fillStyle = '#6a2c14'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const x = R() * w, y = R() * h, r = 40 + R() * 110, c = ['#8a4216', '#50200f', '#a85a1e', '#743214', '#3c1812', '#c07a2c'][Math.floor(R() * 6)], s = Math.floor(R() * 1e9); wrap(g, w, h, x, y, r * 1.5, () => stone(g, rng(s), r, c, { line: 0, a: .55, facets: false })); } scatter(g, w, h, R, 300, 5, 24, ['#2c1a20', '#3a2630', '#c88a44', '#231620', '#5a2a18', '#a4602c'], { line: 1.6 }); })); }
// four clouds in one strip (1024 x 128 each a quarter)
export function clouds() { const R = rng(41); return tex(canvas(2048, 256, (g, W, H) => { for (let k = 0; k < 4; k++) { const w = W / 4; g.save(); g.translate(k * w, 0); const base = H * .72, n = 9 + k * 2, L = []; for (let i = 0; i < n; i++) { const t = i / (n - 1), x = w * (.14 + .72 * t), r = H * (.07 + .22 * Math.sin(Math.PI * t) ** 1.2 * (.6 + .5 * R())); L.push([x, r]); }
  g.beginPath(); g.rect(0, 0, w, base); g.clip(); const paint = (dy, c, kk) => { g.fillStyle = c; for (const [x, r] of L) { g.beginPath(); g.ellipse(x, base - r * .55 + dy, r * 1.35 * kk, r * kk, 0, 0, 7); g.fill(); } g.fillRect(w * .12, base - 10 + dy, w * .76, 12); }; paint(0, '#ffffff', 1); g.save(); g.globalAlpha = .55; paint(26, '#d3d2ec', .86); g.restore(); g.restore(); } }), { rep: false, ani: 4 }); }
// flat acacia and bare white gum, drawn as cut-outs
export function tree(kind) { const R = rng(50 + kind); return tex(canvas(512, 512, (g, w, h) => { const bare = kind === 2; g.strokeStyle = bare ? '#cbbfae' : '#b59f86'; g.lineCap = 'round'; const br = (x, y, a, l, b, d) => { const X = x + Math.cos(a) * l, Y = y - Math.sin(a) * l; g.lineWidth = b; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); if (d) for (const s of [-1, 1]) br(X, Y, a + s * (.35 + R() * .4), l * (.62 + R() * .15), b * .62, d - 1); else if (!bare) tips.push([X, Y]); }; const tips = []; br(w / 2, h, 1.57 + (R() - .5) * .3, h * .26, 17, 4); for (const [c, dy, k] of [['#1d3a33', 8, 1], ['#2f5f43', -2, .9], ['#4c8050', -12, .5]]) { g.fillStyle = c; for (const [x, y] of tips) { g.beginPath(); g.ellipse(x, y + dy, 46 * k, 19 * k, 0, 0, 7); g.fill(); } } }), { rep: false, ani: 4 }); }
