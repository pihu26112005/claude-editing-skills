// Kit: build a model from coloured boxes, cylinders, tubes and plates, merged into one geometry per material. Every part gets its own id, so the ink pass draws a line around it.
import { THREE, V, addId, rng } from './look.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const R = rng(99), M = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion();
export class Kit {
  constructor() { this.g = {}; this.M = null; }
  add(geo, color = '#888888', { mat = 'paint', at = [0, 0, 0], rot = [0, 0, 0], s = 1, id = null } = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo; g.applyMatrix4(M.compose(V(...at), Q.setFromEuler(E.set(...rot)), typeof s === 'number' ? V(s, s, s) : V(...s))); if (this.M) g.applyMatrix4(this.M);
    const n = g.attributes.position.count, c = new THREE.Color(color), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k); addId(g, id ?? R()); (this.g[mat] ??= []).push(g); return this;
  }
  box(w, h, d, x, y, z, c, o = {}) { return this.add(new THREE.BoxGeometry(w, h, d), c, { at: [x, y, z], ...o }); }
  // cylinder along an axis ('x' | 'y' | 'z'), centred
  cyl(r, l, x, y, z, c, axis = 'x', o = {}) { const { seg = 20, r2 = r, open = false } = o; return this.add(new THREE.CylinderGeometry(r2, r, l, seg, 1, open), c, { at: [x, y, z], rot: axis === 'x' ? [0, 0, -Math.PI / 2] : axis === 'z' ? [Math.PI / 2, 0, 0] : [0, 0, 0], ...o }); }
  tube(P, r, c, o = {}) { return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map((p) => V(...p)), false, 'centripetal', o.ten ?? .5), o.n ?? P.length * 6, r, o.seg ?? 8), c, o); }
  rod(a, b, r, c, o = {}) { const A = V(...a), B = V(...b), L = A.distanceTo(B), g = new THREE.CylinderGeometry(r, r, L, o.seg ?? 8); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize())); return this.add(g, c, { ...o, at: A.add(B).multiplyScalar(.5).toArray() }); }
  // plate: polygon [[z, y], ...] extruded along x to thickness t, centred on x
  plate(P, t, x, c, o = {}) { const g = new THREE.ExtrudeGeometry(new THREE.Shape(P.map((p) => new THREE.Vector2(...p))), { depth: t, bevelEnabled: false, curveSegments: 4 }); g.rotateY(-Math.PI / 2); g.translate(x + t / 2, 0, 0); return this.add(g, c, o); }
  // six-sided block from 8 corners: bottom a b c d, top e f g h (counter-clockwise from above)
  hexa(P, c, o = {}) { const F = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], v = [], uv = []; for (const f of F) for (const i of [0, 1, 2, 0, 2, 3]) { v.push(...P[f[i]]); uv.push(...[[0, 0], [1, 0], [1, 1], [0, 1]][i]); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return this.add(g, c, o); }
  quad(a, b, c2, d, c, o = {}) { const g = new THREE.BufferGeometry(), v = []; for (const p of [a, b, c2, a, c2, d]) v.push(...p); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); const [u, w] = o.rep ?? [1, 1]; g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, u, 0, u, w, 0, 0, u, w, 0, w], 2)); g.computeVertexNormals(); return this.add(g, c, o); }
  rivet(x, y, z, r = .022, c = '#b9b6c4', o = {}) { return this.add(new THREE.SphereGeometry(r, 8, 6), c, { at: [x, y, z], ...o }); }
  under(m, f) { const p = this.M; this.M = p ? p.clone().multiply(m) : m; f(); this.M = p; return this; }
  merged() { const o = {}; for (const k in this.g) o[k] = mergeGeometries(this.g[k]); return o; }
  mesh(mats) { const G = new THREE.Group(), g = this.merged(); for (const k in g) { const m = new THREE.Mesh(g[k], mats[k]); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; G.add(m); } return G; }
  inst(mats, n) { const G = new THREE.Group(), g = this.merged(); for (const k in g) { const m = new THREE.InstancedMesh(g[k], mats[k], n); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; G.add(m); } G.setN = (L) => { for (const m of G.children) { m.count = L.length; L.forEach((x, i) => m.setMatrixAt(i, x)); m.instanceMatrix.needsUpdate = true; } }; return G; }
}
export const mat4 = (x, y, z, ry = 0, rx = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), V(1, 1, 1));
