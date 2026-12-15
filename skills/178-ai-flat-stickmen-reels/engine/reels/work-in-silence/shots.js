// Shot list. One S(start, {...}) per shot; a shot ends where the next starts. Bar = 2.85 s (84.2 bpm): after the 9.2 s classroom intro every cut lands on a bar line.
// cam keys: [[u, {p, yaw, pitch, f, focus, ap}]]; env(u) -> light + grade; draw(u) -> people; hud(g, u, t) -> captions and 2D effects.
import { V, clamp, lerp, ease } from '/tpl/lib/world.js';
import * as H from '/tpl/lib/hud.js';
import { tube } from '/tpl/lib/figure.js';

export function shots(K) {
  const { W, st, person, PL, CAST: C, osc, ramp, walk, stand } = K, L = [], S = (t, o) => L.push({ t, ...o });
  const at = (p, dy = 0) => { const [x, y] = H.toScreen(st.camera, p, st.w, st.h); return [x, y + dy]; };
  const say = (g, u, t0, t1, text, p, o = {}) => H.caption(g, u, { t0, t1, text, at: at(p), size: 54, ...o }, st.w);
  // a person: n = name, pos = V, pose, scale (kid .82, adult 1), o = card options
  const P = (n, pos, pose, sc = 1, o = {}) => person(n, { ppm: o.ppm ?? 420 }).show(pos, pose, { scale: sc, ...o });
  const indoor = (o = {}) => ({ sun: [-.35, .9, .85], at: V(0, 0, 0), rad: 9, sunC: '#fffaf0', shade: '#a49cb8', sky: null, grade: { vig: .55, sat: 1.06, con: 1.05 }, ...o });

  // 1 · classroom: the question, the laugh
  const teacher = (u, o = {}) => ({ skin: 'grey', hair: C.teacherHair, chest: C.vest('#7b5a35'), ...stand(), hip: [0, .86], lean: -.04, ...o });
  const KID = .95;
  S(0, { set: PL.classroom, cam: [[0, { p: [-.85, 1.25, 5.1], yaw: 0, pitch: 2.5, f: 50, focus: 5.1, ap: .25 }], [5.7, { p: [-.75, 1.25, 4.85], yaw: 0, pitch: 2.5, f: 50, focus: 4.85, ap: .25 }], [6.7, { p: [2.6, 1.25, 5.1], yaw: 0, pitch: 2.5, f: 50, focus: 5.5, ap: .25 }], [8.2, { p: [2.75, 1.25, 5.0], yaw: 0, pitch: 2.5, f: 50, focus: 5.4, ap: .25 }]], noOut: true,
    env: () => indoor(),
    draw: (u) => { const talk1 = u > .3 && u < 1.9, talk2 = u > 3.6 && u < 5.6, g1 = ramp(u, .3, .7) - ramp(u, 1.6, 2.0), g2 = ramp(u, 3.6, 3.9) - ramp(u, 5.4, 5.8);
      P('teacher', V(-1.55, 0, 0), teacher(u, { hands: [null, [lerp(.06, .36, Math.max(g1, g2)), lerp(.32, .74 + .04 * osc(u, 1.6), Math.max(g1, g2))]], head: -.05 + .04 * osc(u, .5) + .08 * g2, lean: -.04 + .05 * g2 }), 1.12);
      const ans = ramp(u, 2.0, 2.3) - ramp(u, 3.3, 3.7), droop = ramp(u, 4.0, 5.0) * .6 + ramp(u, 6.0, 7.0) * .4;
      P('kid', V(-.55, 0, 0), { ...stand(), flip: -1, hands: [null, [lerp(.06, .2, ans), lerp(.32, .5, ans)]], head: lerp(.05, .45, droop) + .05 * ans, lean: lerp(-.03, .12, droop), bend: droop * .5 }, KID);
      const girl = ramp(u, 5.9, 6.2); P('girl', V(2.15, 0, -.45), { skin: 'grey', ...stand(), hip: [-.02, .47], lean: .12 - .1 * girl + .05 * osc(u, 2.3) * ramp(u, 6.8, 7.2), legs: [[[-.02, .47], [.28, .49], [.30, .04]], [[-.02, .47], [.33, .49], [.36, .04]]], shadow: 0, hair: C.buns('#9b3fd1'), flip: -1, hands: [[.24, .62], [lerp(.28, .42, girl), lerp(.64, .86, girl)]] }, KID);
      for (const [n, x, z, ph] of [['s1', 3.45, -.75, 0], ['s2', 4.75, -.45, 1.7], ['s3', 2.95, .95, .6], ['s4', 4.35, 1.05, 2.2]]) { const lg = ramp(u, 6.6, 6.9) * (.5 + .5 * Math.abs(osc(u, 2.6, ph))); P(n, V(x, 0, z), { skin: 'grey', hip: [-.02, .47], lean: .1 - .22 * lg, legs: [[[-.02, .47], [.28, .49], [.30, .04]], [[-.02, .47], [.33, .49], [.36, .04]]], shadow: 0, flip: -1, head: -.2 * lg, hands: [[.24, .62 + .08 * lg], [.26 + .08 * lg, .64 + .16 * lg]] }, KID); } },
    hud: (g, u) => { say(g, u, .3, 1.8, 'SO, WHAT WILL|YOU BECOME?', V(-1.0, 2.35, 0)); say(g, u, 2.05, 3.45, 'MY OWN _COMPANY._', V(-.25, 2.05, 0)); say(g, u, 3.6, 5.55, '*A COMPANY?*|YOU FAILED MATHS!', V(-1.0, 2.35, 0)); say(g, u, 5.95, 8.2, '*HIM?* HE\'LL NEVER|*MAKE* IT.', V(2.3, 1.75, -.45)); H.laugh(g, u, 6.7, 8.2, at(V(4.0, 1.7, -.6)), st.w, 3); H.laugh(g, u, 6.9, 8.2, at(V(3.4, 1.5, 1.0)), st.w, 5); } });
  S(8.2, { set: PL.classroom, cam: [[0, { p: [-1.05, 1.25, 3.9], yaw: 0, pitch: 1, f: 50, focus: 3.9, ap: 2.4 }], [1.0, { p: [-1.05, 1.22, 3.5], yaw: 0, pitch: 1, f: 50, focus: 3.5, ap: 2.4 }]], noIn: true,
    env: () => indoor(),
    draw: (u) => { P('teacher', V(-1.55, 0, 0), teacher(u, { hands: [null, [.08, .34]], head: .1, lean: -.06 }), 1.12, { ppm: 700 }); P('kid', V(-.55, 0, 0), { ...stand(), flip: -1, hands: [[.02, .28], [.06, .27]], head: .55, lean: .14, bend: .6 }, KID, { ppm: 700 }); },
    hud: (g, u) => { H.laugh(g, u, 0, 1, at(V(1.0, 1.7, -.6)), st.w, 8); } });

  const night = (o = {}) => ({ sun: [.5, .8, .6], at: V(0, 0, -1), rad: 9, sunC: '#6d7aa6', shade: '#33395a', sky: null, grade: { vig: .6, sat: 1.0, con: 1.06 }, ...o });
  const day = (o = {}) => ({ sun: [-.45, .85, .7], at: V(0, 0, -2), rad: 12, sunC: '#fff7ea', shade: '#9690ac', sky: null, grade: { vig: .45, sat: 1.04, con: 1.04 }, ...o });
  const HERO = 1.0, MAN = 1.1;

  // 2 · kitchen, night: the piggy bank is broken, the coins go into a box
  S(9.2, { set: PL.kitchen, cam: [[0, { p: [.45, 1.3, 4.9], yaw: 0, pitch: 3, f: 50, focus: 5.0, ap: .4 }], [2.85, { p: [.3, 1.28, 4.5], yaw: 0, pitch: 3, f: 50, focus: 4.6, ap: .4 }]],
    env: () => night({ sun: [-.4, .7, .6], sunC: '#56618a', shade: '#2a2e48' }),
    draw: (u) => { W.point(0, V(-.1, 1.5, -.1), '#ffcf7a', 2.6); W.glow('kl', '#ffd08a').at(V(-.1, 1.62, -.2), .9, .75); const a = osc(u, .9), b = osc(u, .9, 1.6);
      P('kid', V(.95, 0, -.25), { ...stand(), flip: -1, lean: .42, bend: .3, head: .25, hip: [0, .6], feet: [[-.12, 0], [.12, 0]], knees: [1, 1], hands: [[.42 + .08 * a, .62 + .05 * Math.max(0, a)], [.52 + .1 * b, .64 + .06 * Math.max(0, b)]] }, HERO, { ppm: 520, light: '#fff3e6' }); } });

  // 3 · school hallway: he sells, they laugh
  S(12.05, { set: PL.hallway, cam: [[0, { p: [-.4, 1.25, 4.8], yaw: 0, pitch: 3, f: 50, focus: 5.2, ap: .3 }], [2.85, { p: [-.2, 1.25, 4.5], yaw: 0, pitch: 3, f: 50, focus: 4.9, ap: .3 }]],
    env: () => indoor({ shade: '#aaa2bc' }),
    draw: (u) => { W.glow('hl', '#fff4d0').at(V(0, 2.75, -1.6), 1.2, .5); const give = ramp(u, .4, 1.0);
      P('buyer', V(-1.35, 0, -.6), { skin: 'grey', ...stand(), hands: [null, [lerp(.1, .42, give), lerp(.4, .62, give)]], hold: [null, u < 1.6 ? C.cash : null], lean: .04 }, KID);
      P('kid', V(-.55, 0, -.55), { ...stand(), flip: -1, hands: [[.2, .5], [lerp(.1, .36, give), lerp(.4, .6, give)]], hold: [u > 1.6 ? C.cash : null, null], head: .05 }, KID);
      const lg = Math.abs(osc(u, 2.4)); P('girl', V(.55, 0, -.4), { skin: 'grey', ...stand(), flip: -1, hair: C.buns('#9b3fd1'), lean: -.06 - .08 * lg, head: -.15 * lg, hands: [[.06, .82 + .05 * lg], [.36, .72]] }, KID);
      P('friend', V(1.1, 0, -.75), { skin: 'grey', ...stand(), flip: -1, lean: .2 * lg, bend: .3, head: .2, hands: [[.12, .45 + .1 * lg], [.2, .5]] }, KID); },
    hud: (g, u) => { say(g, u, .55, 2.6, 'LOOK AT *THIS* GUY', V(.6, 1.95, -.4)); H.laugh(g, u, 1.3, 2.7, at(V(1.1, 1.7, -.7)), st.w, 11); } });

  // 4 · lemonade stand, day: a queue
  const STAND = V(1.2, 0, -2.3);
  S(14.9, { set: () => { PL.street(); PL.H.closed.visible = false; PL.H.boxes.visible = false; }, cam: [[0, { p: [.75, 1.3, 5.0], yaw: 0, pitch: 3, f: 46, focus: 6.8, ap: .2 }], [2.85, { p: [.95, 1.3, 4.8], yaw: 0, pitch: 3, f: 46, focus: 6.6, ap: .2 }]],
    env: () => day(),
    draw: (u) => { P('kid', V(1.15, 0, -2.75), { ...stand(), hands: [[.2, .55], [.3 + .15 * Math.max(0, osc(u, .7)), .62]], flip: -1, head: .05 * osc(u, .7) }, KID, { ppm: 360 });
      const step = ramp(u, .9, 1.6); for (let i = 0; i < 5; i++) { const x = .25 - i * .62 + step * .3, wk = u > .9 && u < 1.6; P('q' + i, V(x, 0, -1.75 - (i % 2) * .15), { skin: 'grey', ...(wk ? walk(u * 1.4 + i * .3) : stand()), head: .05 * osc(u, .3, i), hair: i === 2 ? C.cap('#3a6fc0') : null }, i % 2 ? KID : 1.0, { ppm: 360 }); }
      const lv = ramp(u, .2, 2.85); P('leaver', V(lerp(.9, 3.6, lv), 0, -1.0), { skin: 'grey', ...walk(u * 1.5), flip: 1, hands: [null, [.22, .62]], hold: [null, (g2, h2) => { g2.fillStyle = '#fff3a0'; g2.fillRect(h2[0] - .03, h2[1] - .02, .06, .1); g2.lineWidth = .01; g2.strokeStyle = '#16151c'; g2.strokeRect(h2[0] - .03, h2[1] - .02, .06, .1); }] }, 1.0, { ppm: 360 }); } });

  // 5 · same street, night rain: closed, alone
  S(17.75, { set: () => { PL.street(); PL.H.closed.visible = true; PL.H.boxes.visible = true; }, cam: [[0, { p: [1.55, 1.1, 3.6], yaw: 0, pitch: 2, f: 46, focus: 5.2, ap: .35 }], [2.85, { p: [1.6, 1.1, 3.3], yaw: 0, pitch: 2, f: 46, focus: 4.9, ap: .35 }]],
    env: () => night({ sun: [.3, .9, .5], sunC: '#3f4864', shade: '#22263a', grade: { vig: .68, sat: .82, con: 1.08, tint: '#d6dcf4' } }),
    draw: (u) => { W.point(0, V(3.3, 3.2, -.8), '#9fb4ff', 3.5); W.glow('lp', '#cfdcff').at(V(3.34, 3.7, -.8), .9, .6);
      P('kid', V(1.75, 0, -1.6), { ...stand(), hip: [0, .36], lean: .75, bend: .4, head: .5, legs: [[[0, .36], [.3, .52], [.33, .03]], [[0, .36], [.34, .5], [.4, .03]]], hands: [[.36, .55], [.42, .53]], shadow: 0 }, KID, { ppm: 480, light: '#e6eaf8' });
      const wk = lerp(-1.6, 2.6, u / 2.85); P('umb', V(wk, 0, -3.2), { skin: 'dark', ...walk(u * 1.3), hands: [null, [.12, .78]], hold: [null, C.umbrella] }, 1.0, { ppm: 300, light: '#a9b4d8' }); },
    hud: (g, u, t) => { H.rain(g, t, st.w, st.h, 1); } });

  // 6 · the first shop, night: the lights come on
  S(20.6, { set: PL.shop, cam: [[0, { p: [.35, 1.6, 6.6], yaw: 0, pitch: 1, f: 46, focus: 8.2, ap: .2 }], [2.85, { p: [.5, 1.6, 6.3], yaw: 0, pitch: 1, f: 46, focus: 7.9, ap: .2 }]],
    env: (u) => night({ sunC: '#5a6690', shade: '#2c3150' }),
    draw: (u) => { const on = u > 1.5; PL.H.on.visible = on; PL.H.off.visible = !on; if (on) { W.point(0, V(-.6, 1.4, -2.2), '#ffd890', 4.2); W.glow('sh', '#ffe2a0').at(V(-.2, 3.2, -2.7), 3.2, .35); }
      const k = ramp(u, 0, 1.4); P('kid', V(lerp(-1.6, 1.15, k), 0, -1.75), { ...(k < 1 ? walk(u * 1.5, { arms: false }) : stand()), hands: [[.28, .6], [.3, .58]], hold: [null, (g2, h2) => { g2.fillStyle = '#c99a5c'; g2.fillRect(h2[0] - .12, h2[1] - .05, .26, .2); g2.lineWidth = .012; g2.strokeStyle = '#16151c'; g2.strokeRect(h2[0] - .12, h2[1] - .05, .26, .2); }], flip: 1 }, KID, { ppm: 360, light: on ? '#fff1d8' : '#c6cde8' });
      for (const [n, x0, d, dl] of [['c1', 3.0, 1.2, 1.5], ['c2', 3.6, 1.2, 1.8]]) { const m = ramp(u, dl, dl + 1.0); P(n, V(x0 - d * m, 0, -1.3), { skin: 'grey', ...(m > 0 && m < 1 ? walk(u * 1.5) : stand()), flip: -1, head: on ? -.1 : 0 }, 1.0, { ppm: 360, light: on ? '#ffe9c8' : '#b9c0dc' }); } } });

  // 7 · warehouse: his own team
  S(23.45, { set: PL.warehouse, cam: [[0, { p: [-.35, 1.45, 6.6], yaw: 0, pitch: 2, f: 46, focus: 7.6, ap: .25 }], [2.85, { p: [-.1, 1.45, 6.25], yaw: 0, pitch: 2, f: 46, focus: 7.2, ap: .25 }]],
    env: () => indoor({ sunC: '#f4f2ff', shade: '#7e86a8', sun: [-.2, 1, .6] }),
    draw: (u) => { for (const x of [-3, 0, 3]) W.glow('w' + x, '#fff6d8').at(V(x, 1.9, -1.5), 1.0, .45);
      const a = ramp(u, 0, 2.85); P('w1', V(lerp(-2.6, -1.4, a), 0, -1.1), { skin: 'grey', ...walk(u * 1.3), hair: C.hardhat('#f0a020'), hands: [[-.3, .5], [-.32, .48]] }, MAN, { ppm: 360 });
      P('kid', V(.1, 0, -.9), { ...stand(), hands: [[.1, .45], [.26 + .06 * osc(u, .8), .62 + .03 * osc(u, 1.1)]], hold: [null, C.clip], head: .08 }, MAN, { ppm: 360 });
      const b = ramp(u, .2, 2.6); P('w2', V(lerp(2.0, 1.0, b), 0, -1.2), { skin: 'grey', ...walk(u * 1.2), flip: -1, hair: C.hardhat('#f0a020'), hands: [[.2, .66], [.24, .66]], hold: [null, (g2, h2) => { g2.fillStyle = '#c99a5c'; g2.fillRect(h2[0] - .14, h2[1] - .02, .3, .22); g2.lineWidth = .012; g2.strokeStyle = '#16151c'; g2.strokeRect(h2[0] - .14, h2[1] - .02, .3, .22); }] }, MAN, { ppm: 360 }); } });

  // 8 · office at dusk: the deal; pull back, the tower lights up
  S(26.3, { set: PL.office, cam: [[0, { p: [-.3, 1.3, 3.7], yaw: 0, pitch: 3, f: 46, focus: 4.1, ap: .5 }], [2.0, { p: [-.2, 1.35, 4.3], yaw: 0, pitch: 2.5, f: 46, focus: 4.7, ap: .45 }], [5.65, { p: [.35, 1.55, 6.4], yaw: 0, pitch: 1.5, f: 46, focus: 6.8, ap: .3 }]],
    env: (u) => ({ ...night({ sun: [-.5, .5, .6], sunC: '#d896b0', shade: '#3e3058', grade: { vig: .55, sat: 1.05, con: 1.05 } }) }),
    draw: (u) => { const lit = u > 3.0; PL.H.cityOn.visible = lit; PL.H.cityOff.visible = !lit; W.glow('ol', '#ffe7a0').at(V(-.95, 1.12, -1.15), .7, .6); W.point(0, V(-.9, 1.3, -1.0), '#ffd890', 2.0);
      const sh = ramp(u, .2, .7) * (1 - ramp(u, 2.6, 3.2)), pump = .025 * osc(u, 2.2) * sh;
      P('inv', V(-.75, 0, -.45), { skin: 'grey', ...stand(), hair: (g2, r) => C.glasses(g2, r), chest: C.tie('#c22a3a'), hands: [null, [lerp(.1, .34, sh), lerp(.4, .62 + pump, sh)]], lean: .03 }, MAN, { ppm: 520, light: '#ffe2e8' });
      P('kid', V(.05, 0, -.4), { ...stand(), flip: -1, chest: C.tie('#1d1d26'), hands: [null, [lerp(.1, .34, sh), lerp(.4, .62 + pump, sh)]], head: .03 }, MAN, { ppm: 520, light: '#fff0f4' }); } });

  // 9 · red carpet: the arrival
  S(31.95, { set: PL.carpet, cam: [[0, { p: [-1.8, 1.45, 5.0], yaw: 0, pitch: 3, f: 46, focus: 4.4, ap: 2.4 }], [3.0, { p: [-1.6, 1.45, 4.9], yaw: 0, pitch: 3, f: 46, focus: 4.6, ap: 2.4 }], [8.0, { p: [2.2, 1.45, 4.6], yaw: 0, pitch: 3, f: 46, focus: 4.6, ap: 2.4 }], [9.15, { p: [2.5, 1.45, 4.5], yaw: 0, pitch: 3, f: 46, focus: 4.6, ap: 2.4 }]],
    env: (u) => night({ sun: [.4, .9, .7], sunC: '#7882b0', shade: '#30344f', grade: { vig: .55, sat: 1.05, con: 1.06, flash: .9 * (1 - ease(u / .5)) } }),
    draw: (u) => { const kx = u < 3.2 ? -1.3 : lerp(-1.3, 3.6, ramp(u, 4.0, 8.6)), up = ramp(u, 2.6, 3.4), wk = u > 4.0 && u < 8.6;
      W.point(0, V(kx, 2.5, 1.0), '#fff4e0', 3.0);
      if (u > 2.4) P('kid', V(kx, 0, -.45), { ...(wk ? walk(u * 1.35) : stand()), hip: [0, lerp(.35, .625, up) + (wk ? .0 : 0)], lean: lerp(.6, wk ? .06 : 0, up), head: lerp(.3, 0, up), chest: C.tie('#16151c'), ...(up < 1 ? { feet: [[-.05, 0], [.18, 0]] } : {}) }, MAN, { ppm: 440 });
      for (let i = 0; i < 13; i++) { const x = -2.6 + i * .62, ph = i * 1.3, arm = Math.abs(osc(u, 1.1, ph)), girl = i === 9; P('cr' + i, V(x, 0, girl ? -2.15 : -2.75 - (i % 2) * .25), { skin: 'grey', ...stand(), flip: girl ? -1 : i % 2 ? -1 : 1, hair: girl ? C.buns('#9b3fd1') : null, hands: girl ? [[.18, .7], [.1, .55]] : [[.05, .9 + .1 * arm], [.25, .78 + .2 * arm]], hold: girl ? null : [C.phone, null], head: -.1 * arm }, i % 2 ? .95 : 1.05, { ppm: 300, light: '#c8cce0' }); }
      for (let i = 0; i < 14; i++) { const x = -4.4 + i * .66 + .25 * Math.sin(i * 2.1), ph = i * .9, arm = Math.abs(osc(u, .9, ph)); P('fg' + i, V(x + (u / 9.15) * 3.2, -.62 - (i % 3) * .08, 1.3 + (i % 2) * .3), { skin: 'grey', ...stand(), flip: i % 2 ? -1 : 1, hands: [[.0 + .05 * (i % 3), 1.2 + .12 * arm], [.24, 1.05 + .25 * arm]], hold: [i % 3 ? C.phone : null, i % 4 === 1 ? C.phone : null], head: .1 * arm, shadow: 0 }, 1.05, { ppm: 160, light: '#a7acc4' }); } },
    hud: (g, u, t) => { H.flashes(g, u, st.w, st.h, 2.2, 4, [0, .3, 1, .62]); H.confetti(g, u, 3.6, st.w, st.h, 1); say(g, u, 5.1, 6.3, 'WAIT... IS THAT *HIM?*', V(3.5, 2.05, -2.85)); say(g, u, 6.45, 7.9, 'HE *MADE* IT.', V(3.5, 2.05, -2.85)); } });
  return L;
}
