// The nine places of this reel. Each entry: () => shows the set (built once) and returns handles for things that change.
import { THREE, V, rng, toon, Kit, P } from '/tpl/lib/world.js';
import * as SE from '/tpl/lib/sets.js';
const { TX, quad, floorQ, mesh } = SE;
const chalk = (g, s, x, y, size, a = .92, align = 'center') => { g.font = `700 ${size}px "Barlow Condensed"`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = `rgba(240,240,225,${a})`; g.fillText(s, x, y); };

export function build(W) {
  const M = W.M, H = {};
  const P_ = { H,
    classroom: () => W.set('classroom', (g) => {
      g.add(floorQ(SE.planks('#c99f63', '#7a5631', 40), 16, 9, [1, 0, 1.5]));
      g.add(quad(SE.wall2('#e9ddb8', '#2f6a5d', .30, '#6d4b2b'), 16, 3.5, [1, 1.75, -3]));
      const board = TX(2048, 900, (c, w, h) => { c.fillStyle = '#2c5a45'; c.fillRect(0, 0, w, h); const R = rng(3); for (let i = 0; i < 60; i++) { c.strokeStyle = `rgba(230,240,230,${.04 + R() * .06})`; c.lineWidth = 6 + R() * 20; c.beginPath(); const x = R() * w, y = R() * h; c.moveTo(x, y); c.lineTo(x + 100 + R() * 300, y + (R() - .5) * 40); c.stroke(); }
        chalk(c, 'MY DREAM JOB...', 150, 150, 150, .95, 'left'); c.fillStyle = 'rgba(240,240,225,.85)'; c.fillRect(150, 235, 980, 10); chalk(c, 'DOCTOR      CHEF      ARTIST      ASTRONAUT', 1240, 790, 62, .7); SE.grain(c, w, h, .05); });
      const k = new Kit(); k.box(4.0, 1.75, .08, -.4, 1.95, -2.95, '#6b4526').box(.5, .05, .12, .4, 1.06, -2.88, '#6b4526').box(.18, .03, .05, .35, 1.1, -2.86, '#f2f2ea');
      g.add(quad(board, 3.8, 1.6, [-.4, 1.95, -2.9]));
      // clock, calendar, lamps, side board
      k.cyl(.24, .05, 2.6, 2.85, -2.96, '#24242c', 'z', { seg: 28 }); g.add(quad(TX(256, 256, (c) => { c.fillStyle = '#f4f2ea'; c.beginPath(); c.arc(128, 128, 120, 0, 7); c.fill(); c.strokeStyle = '#222'; c.lineWidth = 10; c.beginPath(); c.moveTo(128, 128); c.lineTo(128, 40); c.moveTo(128, 128); c.lineTo(190, 150); c.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; c.fillStyle = '#333'; c.fillRect(128 + Math.cos(a) * 100 - 4, 128 + Math.sin(a) * 100 - 4, 8, 8); } }, { pm: false }), .44, .44, [2.6, 2.85, -2.93], [0, 0, 0], { alpha: true }));
      g.add(quad(TX(512, 512, (c, w, h) => { c.fillStyle = '#f6f3ea'; c.fillRect(0, 0, w, h); c.fillStyle = '#d24b3c'; c.fillRect(0, 0, w, 90); c.strokeStyle = '#9aa'; c.lineWidth = 4; for (let i = 1; i < 7; i++) { c.beginPath(); c.moveTo(i * w / 7, 110); c.lineTo(i * w / 7, h - 20); c.stroke(); } for (let j = 0; j < 5; j++) { c.beginPath(); c.moveTo(10, 110 + j * 80); c.lineTo(w - 10, 110 + j * 80); c.stroke(); } }), .6, .6, [1.95, 2.1, -2.94]));
      const kl = new Kit(); for (const x of [-1.6, 1.4, 4.4]) { kl.cyl(.006, .4, x - .5, 3.3, -1.5, '#111', 'y', { seg: 4 }).cyl(.006, .4, x + .5, 3.3, -1.5, '#111', 'y', { seg: 4 }).box(1.3, .06, .2, x, 3.1, -1.5, '#d9dade'); kl.box(1.2, .02, .14, x, 3.065, -1.5, '#fffdf0', { mat: 'lamp' }); } const lm = mesh(kl, W); lm.traverse((o) => { o.castShadow = false; }); g.add(lm);
      k.box(1.6, 1.3, .06, 5.1, 1.75, -2.95, '#6b4526'); g.add(quad(plainT('#f3f3ef'), 1.48, 1.18, [5.1, 1.75, -2.91]));
      // teacher's desk with globe and lamp
      SE.desk(k, -3.3, -1.6, { w: 1.6, d: .8, h: .8, top: '#7a4a2a', leg: '#5a3520', drawer: '#6a3f24' }); k.box(1.5, .7, .05, -3.3, .45, -1.2, '#6a3f24');
      k.cyl(.02, .18, -3.8, .9, -1.6, '#888', 'y').add(new THREE.SphereGeometry(.17, 20, 14), '#2c6fd0', { at: [-3.8, 1.1, -1.6] }).add(new THREE.SphereGeometry(.07, 10, 8), '#4da34a', { at: [-3.72, 1.15, -1.47] });
      k.cyl(.07, .03, -2.9, .82, -1.7, '#24563a', 'y').rod([-2.9, .82, -1.7], [-2.82, 1.08, -1.7], .012, '#24563a').cyl(.04, .12, -2.76, 1.08, -1.7, '#2e7a4a', 'y', { r2: .1 }); k.box(.3, .06, .2, -3.3, .84, -1.5, '#c23a32').box(.26, .05, .18, -3.3, .89, -1.5, '#2b4fa0');
      // student desks
      for (const [x, z] of [[2.2, -1.0], [3.5, -1.3], [4.8, -1.0], [3.0, .4], [4.4, .5]]) { SE.desk(k, x, z, { w: 1.05, d: .6, h: .72, top: '#dcbc8b', leg: '#26262e' }); k.box(.32, .03, .22, x - .15, .75, z + .05, '#2b5fae').box(.25, .02, .3, x + .2, .745, z, '#f3f0e6'); SE.chair(k, x - .05, z + .55, { seat: '#7c4f2e', face: -1 }); k.box(.25, .32, .12, x + .5, .16, z + .4, ['#2a6fbd', '#2f8a52', '#c0453a'][Math.round(x) % 3]); }
      g.add(mesh(k, W));
    }),

    kitchen: () => W.set('kitchen', (g) => {
      g.add(floorQ(SE.tiles('#3b4255', '#343a4c', 16, 8), 12, 7, [0, 0, 1]));
      g.add(quad(TX(2048, 1024, (c, w, h) => { c.fillStyle = '#3c4660'; c.fillRect(0, 0, w, h); const s = 64; for (let x = 0; x < w; x += s) for (let y = h * .42; y < h * .75; y += s) { c.fillStyle = (x / s + y / s) % 2 < 1 ? '#c9ced8' : '#b9c0cd'; c.fillRect(x + 2, y + 2, s - 4, s - 4); } SE.grain(c, w, h, .06, 1200); }), 12, 3.4, [0, 1.7, -2.5]));
      const k = new Kit(); for (let x = -3.6; x < 3.7; x += .9) { k.box(.86, .7, .38, x, 2.45, -2.3, '#4a566f').box(.05, .2, .03, x + .3, 2.2, -2.1, '#c0c4cc'); k.box(.86, .82, .6, x, .41, -2.2, '#465169').box(.05, .2, .03, x + .3, .62, -1.9, '#c0c4cc'); }
      k.box(8, .05, .64, 0, .84, -2.2, '#9aa2b4'); k.box(.9, .02, .5, 1.4, .875, -2.2, '#15151a'); for (const [x, z] of [[1.2, -2.3], [1.6, -2.3], [1.2, -2.08], [1.6, -2.08]]) k.cyl(.09, .015, x, .89, z, '#2a2a33', 'y'); k.cyl(.12, .2, 1.35, .98, -2.2, '#b23a3a', 'y', { seg: 16 }).box(.85, .55, .04, 1.4, .45, -1.89, '#2a2e3a');
      k.box(1.6, 1.0, .06, -1.2, 1.75, -2.47, '#2a3046'); g.add(quad(TX(512, 320, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#0e1a3a'); q.addColorStop(1, '#2a3f72'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.fillStyle = '#e8eefa'; for (let i = 0; i < 30; i++) c.fillRect(Math.random() * w, Math.random() * h * .6, 2, 2); c.fillStyle = '#121a30'; c.fillRect(0, h * .7, w, h * .3); c.fillStyle = '#ffd36b'; for (let i = 0; i < 8; i++) c.fillRect(20 + i * 60, h * .75, 14, 12); c.fillStyle = '#2a3046'; c.fillRect(w / 2 - 6, 0, 12, h); c.fillRect(0, h / 2 - 6, w, 12); }), 1.5, .92, [-1.2, 1.75, -2.43], [0, 0, 0], { unlit: .9 }));
      for (let i = 0; i < 4; i++) k.cyl(.06, .16, -2.6 + i * .25, 2.88, -2.25, ['#c08a4a', '#7a8aa0', '#b05a4a', '#c0b080'][i], 'y');
      SE.desk(k, -.1, -.2, { w: 1.5, d: .8, h: .78, top: '#c98a4e', leg: '#2a2026' }); SE.chair(k, 1.0, -.1, { seat: '#6e4a30', face: -1 }); SE.box(k, -.45, .805, -.25, [.5, .34, .4]);
      const R = rng(4); for (let i = 0; i < 9; i++) k.add(new THREE.TetrahedronGeometry(.05 + R() * .04), '#f29bb5', { at: [.2 + R() * .45, .83, -.1 - R() * .4], rot: [R() * 3, R() * 3, R() * 3] }); for (let i = 0; i < 12; i++) k.cyl(.035, .012, .1 + R() * .6, .79, -.05 - R() * .5, '#f2c230', 'y', { seg: 12 }); k.add(new THREE.SphereGeometry(.12, 14, 10, 0, 6.283, 0, 1.6), '#f29bb5', { at: [.55, .83, -.35], s: [1.2, .9, 1] });
      const kl = new Kit(); SE.lampHang(kl, -.1, 1.9, -.2, { len: 1.6, c: '#2a2a30', w: .4 }); const lm = mesh(kl, W); lm.traverse((o) => { o.castShadow = false; }); g.add(lm); g.add(mesh(k, W));
    }),
    hallway: () => W.set('hallway', (g) => {
      g.add(floorQ(SE.tiles('#cfc3a8', '#8f8a7e', 12, 6, 'rgba(60,50,40,.25)'), 14, 7, [0, 0, 1]));
      g.add(quad(SE.wall2('#e7dcbc', '#4e8a6a', .32, '#3c5f4c'), 14, 3.4, [0, 1.7, -2.6]));
      const k = new Kit(); for (const x0 of [-4.2, 2.3]) for (let i = 0; i < 4; i++) { const x = x0 + i * .52; k.box(.5, 1.9, .45, x, .95, -2.35, '#2f5f9e').box(.3, .04, .02, x, 1.6, -2.12, '#1c3c6a').box(.3, .04, .02, x, 1.5, -2.12, '#1c3c6a').box(.03, .15, .02, x + .17, 1.1, -2.12, '#c8ccd4'); }
      k.box(1.1, 2.15, .1, 0, 1.08, -2.55, '#6b4526').box(.95, 2.05, .06, 0, 1.03, -2.5, '#8a5a32').box(.4, .5, .02, 0, 1.55, -2.46, '#bfe1f0').cyl(.04, .04, .35, 1.0, -2.45, '#d8c070', 'z'); k.box(.45, .12, .03, 0, 2.3, -2.5, '#f2f0e6');
      k.box(1.1, .75, .05, -1.5, 1.9, -2.55, '#b98a52'); for (const [x, y, c] of [[-1.75, 2.05, '#f4f1e6'], [-1.35, 1.95, '#f2d56a'], [-1.55, 1.75, '#ea8f8f'], [-1.2, 1.72, '#9fd0f0']]) k.box(.26, .22, .01, x, y, -2.52, c);
      k.cyl(.2, .04, 1.5, 2.55, -2.56, '#25252d', 'z', { seg: 24 }).cyl(.17, .045, 1.5, 2.55, -2.56, '#f4f2ea', 'z', { seg: 24 });
      k.box(1.0, .04, .5, -.75, .7, -1.2, '#8a5a32'); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.box(.04, .7, .04, -.75 + a * .44, .35, -1.2 + b * .2, '#3a2a20'); SE.box(k, -.75, .72, -1.2, [.45, .22, .35], '#d9a860', '#f0d080'); for (let i = 0; i < 6; i++) k.cyl(.03, .06, -.9 + (i % 3) * .14, .97, -1.3 + Math.floor(i / 3) * .15, ['#e84a6a', '#f2c230', '#5ab0e0'][i % 3], 'y');
      const kl = new Kit(); SE.lampHang(kl, 0, 2.95, -1.6, { len: .6, c: '#e8e4d8', w: .5 }); const lm = mesh(kl, W); lm.traverse((o) => { o.castShadow = false; }); g.add(lm); g.add(mesh(k, W));
    }),
    street: () => W.set('street', (g) => {
      g.add(quad(SE.facade({ cols: 4, rows: 4, wall: '#a49f9a', frame: '#2f2c34', glass: '#6c7a94', stripes: 64, top: .02, bottom: .25, tall: .9, seed: 3, extra: (c, w, h) => { c.fillStyle = '#5b5560'; c.fillRect(0, h * .76, w, h * .24); c.fillStyle = '#3b3640'; c.fillRect(w * .08, h * .8, w * .3, h * .2); c.fillRect(w * .62, h * .8, w * .3, h * .2); } }), 12, 12, [0, 6, -4.5]));
      g.add(floorQ(TX(1024, 512, (c, w, h) => { c.fillStyle = '#b3b1b4'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(60,60,70,.35)'; c.lineWidth = 3; for (let x = 0; x < w; x += 85) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y < h; y += 128) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } SE.grain(c, w, h, .06); }), 16, 4, [0, .12, -2.5]));
      g.add(floorQ(TX(2048, 1024, (c, w, h) => { c.fillStyle = '#7d7f88'; c.fillRect(0, 0, w, h); const R = rng(8); for (let i = 0; i < 3000; i++) { c.fillStyle = R() < .5 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.08)'; c.fillRect(R() * w, R() * h, 3, 3); } c.fillStyle = '#e8e8ea'; for (let x = 0; x < w; x += 340) c.fillRect(x, h * .55, 180, 14); SE.grain(c, w, h, .05); }), 30, 10, [0, 0, 4]));
      const k = new Kit(); k.box(16, .12, .18, 0, .06, -.52, '#8e8c92');
      // lemonade stand
      const sx = 1.2, sz = -2.3; k.box(1.7, .9, .6, sx, .57, sz, '#f0d66a').box(1.76, .06, .66, sx, 1.05, sz, '#c98a4e'); for (const a of [-1, 1]) k.box(.06, 1.25, .06, sx + a * .82, 1.62, sz + .25, '#c98a4e'); k.box(1.9, .05, .9, sx, 2.25, sz + .1, '#f4f4ee', { rot: [.28, 0, 0] });
      g.add(quad(TX(1024, 256, (c, w, h) => { for (let x = 0; x < w; x += 128) { c.fillStyle = (x / 128) % 2 ? '#f6f4ec' : '#f2c230'; c.fillRect(x, 0, 128, h); } for (let x = 0; x < w; x += 64) { c.beginPath(); c.arc(x + 32, h - 4, 32, 0, Math.PI); c.fillStyle = (x / 128 | 0) % 2 ? '#f6f4ec' : '#f2c230'; c.fill(); } }), 1.92, .5, [sx, 2.08, sz + .58], [-.25, 0, 0]));
      g.add(quad(TX(512, 128, (c, w, h) => { c.fillStyle = '#fbf3d8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#3a2a20'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); c.font = '700 84px "Barlow Condensed"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#c4462a'; c.fillText('FRESH  JUICE', w / 2, h / 2 + 4); }), 1.3, .33, [sx, 2.55, sz + .2]));
      g.add(quad(TX(512, 256, (c, w, h) => { for (let y = 0; y < h; y += 32) { c.fillStyle = (y / 32) % 2 ? '#f5f0dc' : '#efd36a'; c.fillRect(0, y, w, 32); } }), 1.7, .9, [sx, .57, sz + .305]));
      for (let i = 0; i < 5; i++) k.cyl(.04, .1, sx - .5 + i * .14, 1.13, sz + .15, '#f8f0c0', 'y', { seg: 10 }); k.cyl(.08, .26, sx + .55, 1.21, sz + .05, '#ffe27a', 'y', { seg: 14 }); for (let i = 0; i < 6; i++) k.add(new THREE.SphereGeometry(.05, 10, 8), '#f2d230', { at: [sx - .2 + (i % 3) * .1, 1.13, sz - .08 + (i > 2 ? .08 : 0)] });
      H.closed = new THREE.Group(); H.closed.add(quad(TX(512, 192, (c, w, h) => { c.fillStyle = '#f2ede0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a1e1e'; c.lineWidth = 14; c.strokeRect(7, 7, w - 14, h - 14); c.font = '700 120px "Barlow Condensed"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#b22a2a'; c.fillText('CLOSED', w / 2, h / 2 + 6); }), .8, .3, [sx - .2, .8, sz + .33], [0, 0, -.08])); g.add(H.closed);
      SE.tree(k, -2.6, -3.3, 4.2, '#2a2228', 3); SE.tree(k, 3.9, -3.3, 4.0, '#2a2228', 5); SE.lamppost(k, 2.9, -.8, 3.8); k.cyl(.3, .7, -1.4, .47, -3.7, '#1c1c22', 'y', { seg: 16 }).cyl(.27, .65, -.8, .44, -3.7, '#22222a', 'y', { seg: 16 });
      H.boxes = new THREE.Group(); const kb = new Kit(); SE.box(kb, -.1, .12, -2.0, [.5, .35, .4]); SE.box(kb, .1, .12, -1.5, [.45, .3, .38], '#a87d45'); kb.add(new THREE.BoxGeometry(.45, .3, .38), '#a87d45', { at: [-.55, .3, -1.6], rot: [0, .4, .5] }); H.boxes.add(mesh(kb, W)); g.add(H.boxes);
      g.add(mesh(k, W));
    }),
    shop: () => W.set('shop', (g) => {
      g.add(quad(SE.brick('#7e3a2e', '#4a2420'), 12, 6, [0, 3, -3.2]));
      g.add(floorQ(SE.plainT('#4a4c58', .06, (c, w, h) => { c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 3; for (let x = 0; x < w; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } }), 14, 3.4, [0, .12, -1.5]));
      g.add(floorQ(SE.plainT('#2c2e38', .05), 30, 10, [0, 0, 5]));
      const k = new Kit(); k.box(4.6, .1, .3, 0, 2.4, -3.0, '#22242e').box(.12, 2.4, .2, -2.25, 1.2, -3.05, '#22242e').box(.12, 2.4, .2, 1.1, 1.2, -3.05, '#22242e').box(.12, 2.4, .2, 2.25, 1.2, -3.05, '#22242e');
      k.box(3.4, 1.0, .25, -.2, 3.2, -3.0, '#15161d').box(3.5, .06, .3, -.2, 2.68, -2.95, '#c9a24a').box(3.5, .06, .3, -.2, 3.72, -2.95, '#c9a24a');
      const sign = (on) => TX(1024, 300, (c, w, h) => { c.fillStyle = '#111219'; c.fillRect(0, 0, w, h); c.font = '700 230px "Barlow Condensed"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = '22px'; if (on) { c.shadowColor = '#ffcf4a'; c.shadowBlur = 40; } c.fillStyle = on ? '#ffd451' : '#3a3628'; c.fillText('OPEN', w / 2, h / 2 + 10); c.shadowBlur = 0; for (const x of [110, 160, 210, w - 110, w - 160, w - 210]) { c.beginPath(); c.arc(x, h / 2, 12, 0, 7); c.fillStyle = on ? '#ffe28a' : '#3a3628'; c.fill(); } });
      const win = (on) => TX(1024, 640, (c, w, h) => { c.fillStyle = on ? '#f6dca0' : '#1d2230'; c.fillRect(0, 0, w, h); for (let y = 120; y < h; y += 150) { c.fillStyle = on ? '#b58a4a' : '#141824'; c.fillRect(0, y, w, 14); for (let x = 20; x < w - 60; x += 70 + (x * 7) % 30) { c.fillStyle = on ? ['#d9a860', '#c98f4c', '#e8c27a'][(x / 70 | 0) % 3] : '#252a3a'; c.fillRect(x, y - 70, 58, 70); } } if (on) { const q = c.createRadialGradient(w / 2, 0, 0, w / 2, 0, h); q.addColorStop(0, 'rgba(255,250,220,.5)'); q.addColorStop(1, 'rgba(255,250,220,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); } });
      H.off = new THREE.Group(); H.on = new THREE.Group();
      H.off.add(quad(sign(false), 3.3, .9, [-.2, 3.2, -2.87]), quad(win(false), 3.2, 2.3, [-.6, 1.2, -3.1])); H.on.add(quad(sign(true), 3.3, .9, [-.2, 3.2, -2.87], [0, 0, 0], { unlit: 1 }), quad(win(true), 3.2, 2.3, [-.6, 1.2, -3.1], [0, 0, 0], { unlit: 1 })); g.add(H.off, H.on);
      k.box(1.0, 2.2, .06, 1.7, 1.1, -3.12, '#2a3a5a').box(.9, 2.1, .05, 1.9, 1.05, -2.75, '#36507a', { rot: [0, -1.1, 0] }).box(.4, .5, .02, 1.95, 1.55, -2.6, '#cde6f2', { rot: [0, -1.1, 0] });
      for (const [x, z, y] of [[-2.9, -2.6, .12], [-2.9, -2.6, .44], [-3.4, -2.4, .12], [-2.6, -2.0, .12], [-.9, -2.2, .12], [-.9, -2.2, .44], [-.9, -2.2, .76], [-.45, -2.2, .12], [-.45, -2.2, .44]]) SE.box(k, x, y, z, [.44, .32, .36]);
      k.box(.05, 1.2, .05, -.2, .7, -2.05, '#b12a2a', { rot: [0, 0, -.3] }).box(.5, .04, .3, -.65, .16, -2.2, '#b12a2a').cyl(.08, .06, -.4, .1, -2.05, '#111', 'z').cyl(.08, .06, -.9, .1, -2.05, '#111', 'z');
      SE.lamppost(k, -4.2, -1.2, 3.8); g.add(mesh(k, W));
    }),
    warehouse: () => W.set('warehouse', (g) => {
      g.add(quad(SE.corrugated('#66748e'), 16, 6, [0, 3, -4]));
      g.add(floorQ(TX(2048, 1024, (c, w, h) => { c.fillStyle = '#b9bbc0'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(70,70,80,.25)'; c.lineWidth = 4; for (let x = 0; x < w; x += 256) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y < h; y += 256) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.fillStyle = '#e8b520'; c.fillRect(0, h * .42, w, 14); SE.grain(c, w, h, .06, 1500); }), 16, 8, [0, 0, 0]));
      const k = new Kit(), R = rng(6); for (const x0 of [-4.2, -1.2, 1.8, 4.8]) { for (const a of [0, 2.4]) { k.box(.1, 3.6, .1, x0 + a, 1.8, -3.2, '#d8641e').box(.1, 3.6, .1, x0 + a, 1.8, -2.4, '#d8641e'); } for (const y of [.15, 1.25, 2.35]) { k.box(2.5, .1, .08, x0 + 1.2, y, -2.4, '#2f5aa0').box(2.5, .1, .08, x0 + 1.2, y, -3.2, '#2f5aa0'); for (let i = 0; i < 4; i++) if (R() < .85) { const n = 1 + Math.floor(R() * 2); for (let j = 0; j < n; j++) SE.box(k, x0 + .35 + i * .58, y + .05 + j * .38, -2.8, [.5, .36, .6]); } } }
      SE.box(k, -2.2, 0, -1.3, [.5, .36, .45]); SE.box(k, -2.2, .36, -1.3, [.5, .36, .45]); SE.box(k, 3.2, 0, -1.0, [.5, .36, .45]); k.box(1.0, .12, 1.0, 3.2, .06, -1.0, '#9a7a4a');
      k.box(.6, .1, .9, -3.3, .1, -1.2, '#c4262a').box(.06, 1.0, .06, -3.55, .55, -1.2, '#c4262a', { rot: [0, 0, .3] });
      const kl = new Kit(); for (const x of [-3, 0, 3]) SE.lampHang(kl, x, 3.6, -1.5, { len: 1.6, c: '#2a2e3a', w: .6 }); const lm = mesh(kl, W); lm.traverse((o) => { o.castShadow = false; }); g.add(lm); g.add(mesh(k, W));
    }),
    office: () => W.set('office', (g) => {
      const city = (lit) => TX(2048, 1536, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#3a2a5e'); q.addColorStop(.45, '#7a3f78'); q.addColorStop(.75, '#c8607a'); q.addColorStop(1, '#e8906a'); c.fillStyle = q; c.fillRect(0, 0, w, h); const R = rng(11);
        for (const [n, y0, col, ws] of [[16, .55, '#3a3a6a', .6], [11, .45, '#2a2c58', .8]]) for (let i = 0; i < n; i++) { const bw = 90 + R() * 160, x = R() * w, top = h * (y0 + R() * .2) - (n < 12 ? 200 : 0), H2 = h - top; c.fillStyle = col; c.fillRect(x, top, bw, H2); for (let yy = top + 20; yy < h; yy += 34) for (let xx = x + 12; xx < x + bw - 16; xx += 26) if (R() < ws) { c.fillStyle = R() < .7 ? '#ffd46a' : '#8fc4f0'; c.fillRect(xx, yy, 12, 16); } }
        c.fillStyle = '#25264e'; c.fillRect(w * .55, h * .28, 360, h); for (let yy = h * .28 + 30; yy < h; yy += 34) for (let xx = w * .55 + 20; xx < w * .55 + 340; xx += 28) if (R() < .55) { c.fillStyle = R() < .7 ? '#ffd46a' : '#8fc4f0'; c.fillRect(xx, yy, 13, 16); } c.fillStyle = lit ? '#ffe04a' : '#35366a'; c.fillRect(w * .55 + 10, h * .30, 340, 60); if (lit) { c.shadowColor = '#ffe04a'; c.shadowBlur = 60; c.fillRect(w * .55 + 10, h * .30, 340, 60); } });
      H.cityOff = quad(city(false), 40, 30, [4, 9, -30], [0, 0, 0], { unlit: 1, ink: 0 }); H.cityOn = quad(city(true), 40, 30, [4, 9, -30], [0, 0, 0], { unlit: 1, ink: 0 }); g.add(H.cityOff, H.cityOn);
      g.add(floorQ(SE.planks('#4a2a26', '#2e1a18', 48), 14, 9, [0, 0, 1]));
      const k = new Kit(); k.box(14, .08, .08, 0, 3.3, -3, '#121218').box(14, .1, .1, 0, .05, -3, '#121218'); for (let x = -6; x <= 6; x += 2.1) k.box(.08, 3.3, .08, x, 1.65, -3, '#121218'); k.box(14, .05, .06, 0, 1.1, -3, '#121218');
      SE.desk(k, -.2, -1.2, { w: 1.8, d: .85, h: .78, top: '#2a1a16', leg: '#1a1012' }); k.box(1.7, .72, .8, -.2, .38, -1.2, '#24161a'); k.box(.6, .38, .03, -.25, 1.05, -1.35, '#15151c').box(.56, .33, .01, -.25, 1.05, -1.33, '#6f9fd0', { mat: 'glow' }).box(.1, .2, .06, -.25, .87, -1.38, '#15151c');
      k.cyl(.08, .03, -.95, .8, -1.2, '#c9a24a', 'y').cyl(.015, .3, -.95, .95, -1.2, '#c9a24a', 'y').box(.32, .1, .14, -.95, 1.12, -1.2, '#2c7a4a'); k.box(.3, .01, .22, .35, .785, -1.1, '#f4f1e6'); SE.chair(k, -.2, -1.9, { seat: '#1c1c22', c: '#111' });
      g.add(mesh(k, W)); const rug = quad(TX(512, 512, (c, w, h) => { c.fillStyle = '#7a1e26'; c.beginPath(); c.arc(w / 2, h / 2, w / 2 - 4, 0, 7); c.fill(); c.strokeStyle = '#a6323a'; c.lineWidth = 8; c.beginPath(); c.arc(w / 2, h / 2, w / 2 - 40, 0, 7); c.stroke(); }, { pm: false }), 4.2, 4.2, [-.2, .01, -.6], [-Math.PI / 2, 0, 0], { alpha: true, ink: 0 }); g.add(rug);
    }),
    carpet: () => W.set('carpet', (g) => {
      g.add(quad(SE.facade({ cols: 7, rows: 5, wall: '#1d1f2e', frame: '#141520', glass: '#262a40', lit: .55, litC: '#d8a64a', m: .22, top: .02, bottom: .3, mull: false, seed: 5, extra: (c, w, h, R) => { for (let i = 0; i < 9; i++) { c.fillStyle = R() < .5 ? '#5a7fb0' : '#e0b450'; c.fillRect(R() * w, R() * h * .6, 90, 100); } c.fillStyle = '#13141c'; c.fillRect(0, h * .72, w, h * .28); c.fillStyle = '#2f4f7a'; for (let x = 60; x < w; x += 300) c.fillRect(x, h * .76, 240, h * .17); c.fillStyle = '#d8a64a'; c.fillRect(0, h * .73, w, 14); c.fillStyle = '#4ab0d0'; c.fillRect(0, h * .745, w * .3, 8); } }), 20, 14, [0, 6.5, -6]));
      g.add(floorQ(SE.plainT('#2a2b33', .06), 30, 12, [0, 0, 1]));
      const k = new Kit(); k.box(16, .02, 1.3, 1, .011, -1.6, '#c4161e'); for (let x = -4; x <= 6; x += 1.6) { k.cyl(.05, .95, x, .48, -.8, '#c9a24a', 'y', { seg: 12 }).add(new THREE.SphereGeometry(.08, 12, 8), '#e0b85a', { at: [x, .98, -.8] }).cyl(.14, .04, x, .02, -.8, '#c9a24a', 'y', { seg: 16 }); if (x < 6) k.tube([[x, .88, -.8], [x + .8, .66, -.8], [x + 1.6, .88, -.8]], .025, '#8a1420'); }
      SE.car(k, -3.2, -1.7, '#262734', 1);
      const kl = new Kit(); for (let i = 0; i < 40; i++) { const x = -8 + i * .45; kl.add(new THREE.SphereGeometry(.06, 8, 6), '#fff2b0', { at: [x, 4.6 - .5 * Math.sin((i % 10) / 10 * Math.PI), -4.5], mat: 'lamp' }); } kl.tube(Array.from({ length: 21 }, (_, i) => [-8 + i * .9, 4.68 - .5 * Math.sin((i % 5) / 5 * Math.PI), -4.5]), .008, '#111'); const lm = mesh(kl, W); lm.traverse((o) => { o.castShadow = false; }); g.add(lm);
      g.add(mesh(k, W));
    }),
  };
  function plainT(c) { return SE.plainT(c, .03); }
  return P_;
}
