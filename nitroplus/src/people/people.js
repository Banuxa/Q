// Готовые люди с анимацией для three.js. Модели и движения: Quaternius, CC0. Как пользоваться: README.md рядом.
import * as T from 'three';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Q = () => new T.Quaternion(), X = V(1), Y = V(0, 1), Z = V(0, 0, 1), id4 = new T.Matrix4();
const PAR = {spine_01: 'pelvis', spine_02: 'spine_01', spine_03: 'spine_02', neck_01: 'spine_03', Head: 'neck_01', clavicle: 'spine_03', upperarm: 'clavicle_', lowerarm: 'upperarm_', hand: 'lowerarm_', thigh: 'pelvis', calf: 'thigh_', foot: 'calf_', ball: 'foot_'};
const LOOP = /Loop|^(idle|walk|jog|sprint|cidle|cwalk|air)$/; // эти движения идут по кругу
const u8 = x => x instanceof Uint8Array ? x : new Uint8Array(x);

// bin: содержимое athlete.bin или soldier.bin; faces: [содержимое *0.webp, содержимое *1.webp]
export async function loadPeople(bin, faces) {
  const u = u8(bin), b = u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength), n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)));
  let o = 4 + n; const anim = new Int16Array(b, o, h.anim / 2); o += h.anim + 3 & ~3; const I = Object.fromEntries(h.bones.map((x, i) => [x, i])), par = h.bones.map(x => { if (x === 'pelvis') return -1; const s = /_[lr]$/.test(x) ? x.slice(-1) : '', p = PAR[s ? x.slice(0, -2) : x]; return I[p.endsWith('_') ? p + s : p]; });
  for (const m of h.models) { m.J = m.J.map(p => V(...p)); m.pel = m.J[0].y; for (const l of m.lod) { l.data = new DataView(b, o, l.v * 28); o += l.v * 28; l.ix = new Uint16Array(b, o, l.i); o += l.i * 2 + 3 & ~3; } }
  const mats = []; for (let i = 0; i < h.models.length; i++) { const t = new T.Texture(await createImageBitmap(new Blob([faces[i]], {type: 'image/webp'}))); t.flipY = false; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; mats[i] = new T.MeshLambertMaterial({map: t, vertexColors: true}); }
  const pack = {bones: h.bones, clips: h.clips, models: h.models, I, par, anim, mats, cache: new Map()}; pack.make = (body = 0, colors = {}) => new Person(pack, body, colors); return pack;
}
function shape(l) { // буферы общие для всех, цвет свой
  if (l.g) return l; const n = l.v, d = l.data, p = new Float32Array(n * 3), nr = new Int8Array(n * 4), uv = new Uint16Array(n * 2), si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4); l.c = new Float32Array(n * 3); l.t = new Uint8Array(n);
  for (let i = 0; i < n; i++) { const o = i * 28; for (let k = 0; k < 3; k++) { p[i * 3 + k] = d.getInt16(o + k * 2, true) / 16000; nr[i * 4 + k] = d.getInt8(o + 8 + k); l.c[i * 3 + k] = (d.getUint8(o + 24 + k) / 255) ** 2 * 1.6; } uv[i * 2] = d.getUint16(o + 12, true); uv[i * 2 + 1] = d.getUint16(o + 14, true); for (let k = 0; k < 4; k++) { si[i * 4 + k] = d.getUint8(o + 16 + k); sw[i * 4 + k] = d.getUint8(o + 20 + k); } l.t[i] = d.getUint8(o + 27); }
  l.g = {position: new T.BufferAttribute(p, 3), normal: new T.BufferAttribute(nr, 4, true), uv: new T.BufferAttribute(uv, 2, true), skinIndex: new T.BufferAttribute(si, 4), skinWeight: new T.BufferAttribute(sw, 4, true), index: new T.BufferAttribute(l.ix, 1)}; return l;
}
const m1 = new T.Matrix4(), m2 = new T.Matrix4(), a1 = V(), a2 = V(), a3 = V(), e1 = V(), e2 = V(), e3 = V(), e4 = V(), e5 = V(), e6 = V(), q3 = Q(), NX = V(-1);
const frame = (m, x, z) => { a1.copy(x).normalize(); a3.copy(z).addScaledVector(a1, -z.dot(a1)).normalize(); a2.crossVectors(a3, a1); return m.makeBasis(a1, a2, a3); };
const turn = (out, x0, z0, x1, z1) => { frame(m1, x0, z0).transpose(); frame(m2, x1, z1).multiply(m1); return out.setFromRotationMatrix(m2); };

export class Person {
  constructor(pack, body, colors) {
    this.pack = pack; this.body = body; this.M = pack.models[body]; this.colors = {1: 0xffffff, 2: 0x333333, 3: 0x3a2a20, 4: 0xffffff, 5: 0x222222, ...colors}; this.g = new T.Group(); this.P = this.M.J.map(p => p.clone()); this.R = this.M.J.map(Q); this.tracks = []; this.lv = 0; this.a = new Float32Array(pack.bones.length * 4); this.pp = V();
    const sk = this.sk = new T.Skeleton(this.M.J.map(() => new T.Bone()), this.M.J.map(() => new T.Matrix4())); sk.update = () => { if (sk.boneTexture && this.fresh) { sk.boneTexture.needsUpdate = true; this.fresh = false; } };
    this.mesh = new T.SkinnedMesh(this.geom(0), pack.mats[body]); this.mesh.bindMode = T.DetachedBindMode; this.mesh.bind(sk, id4); this.mesh.boundingSphere = new T.Sphere(V(0, .9, 0), 1.8); this.mesh.castShadow = this.mesh.receiveShadow = true; this.g.add(this.mesh);
  }
  geom(li) { const {cache} = this.pack, key = this.body + ':' + li + ':' + JSON.stringify(this.colors); if (cache.has(key)) return cache.get(key); const l = shape(this.M.lod[li]), g = new T.BufferGeometry(), c = new Float32Array(l.c), pal = {}; for (const k in this.colors) pal[k] = new T.Color(this.colors[k]); for (let i = 0; i < l.v; i++) { const q = pal[l.t[i]]; if (l.t[i] && q) { c[i * 3] *= q.r; c[i * 3 + 1] *= q.g; c[i * 3 + 2] *= q.b; } } const {index, ...a} = l.g; for (const k in a) g.setAttribute(k, a[k]); g.setIndex(index); g.setAttribute('color', new T.BufferAttribute(c, 3)); g.boundingSphere = new T.Sphere(V(0, .9, 0), 1.8); cache.set(key, g); return g; }
  paint(colors) { Object.assign(this.colors, colors); this.mesh.geometry = this.geom(this.lv); }
  lod(d) { const v = d > (this.lv === 2 ? 38 : 42) ? 2 : d > (this.lv === 0 ? 13 : 11) ? 1 : 0; if (v !== this.lv) { this.lv = v; this.mesh.geometry = this.geom(v); } }
  // включить движение; прежнее плавно уходит за fade секунд
  play(name, {fade = .2, speed = 1, once = false, at = 0} = {}) { if (!this.pack.clips[name]) throw Error('нет движения ' + name); const top = this.tracks.at(-1); if (top && top.name === name && !once) { top.speed = speed; return top; } const t = {name, speed, once, t: at, w: this.tracks.length ? 0 : 1, fade}; this.tracks.push(t); return t; }
  add(name, u, w) { const {anim, clips} = this.pack, NB = this.pack.bones.length, c = clips[name], st = 3 + NB * 4, end = LOOP.test(name) || c.n < 2 ? 0 : 1, f = end ? Math.max(0, Math.min(.9999, u)) * (c.n - 1) : (u - Math.floor(u)) * c.n, i = Math.floor(f), k = f - i, o = c.off + i % c.n * st, p = c.off + (i + 1) % c.n * st, a = this.a, s = w / 32767, e = w / 8000 * this.M.pel;
    this.pp.x += (anim[o] * (1 - k) + anim[p] * k) * e; this.pp.y += (anim[o + 1] * (1 - k) + anim[p + 1] * k) * e; this.pp.z += (anim[o + 2] * (1 - k) + anim[p + 2] * k) * e;
    for (let b = 0; b < NB * 4; b += 4) { const x = o + 3 + b, y = p + 3 + b, d = anim[x] * anim[y] + anim[x + 1] * anim[y + 1] + anim[x + 2] * anim[y + 2] + anim[x + 3] * anim[y + 3] < 0 ? -k : k, A = anim[x] * (1 - k) + anim[y] * d, B = anim[x + 1] * (1 - k) + anim[y + 1] * d, C = anim[x + 2] * (1 - k) + anim[y + 2] * d, D = anim[x + 3] * (1 - k) + anim[y + 3] * d, g = a[b] * A + a[b + 1] * B + a[b + 2] * C + a[b + 3] * D < 0 ? -s : s; a[b] += A * g; a[b + 1] += B * g; a[b + 2] += C * g; a[b + 3] += D * g; } }
  // смешать движения самому: [[имя, доля круга 0..1, вес], ...]
  mix(list) { this.a.fill(0); this.pp.set(0, 0, 0); let s = 0; for (const x of list) s += x[2]; for (const [n, u, w] of list) if (w / s > .002) this.add(n, u, w / s); this.P[0].copy(this.pp); for (let i = 0; i < this.R.length; i++) this.R[i].fromArray(this.a, i * 4).normalize(); this.fk(); }
  fk(from = 1) { const {par} = this.pack, J = this.M.J; for (let i = Math.max(1, from); i < par.length; i++) this.P[i].copy(J[i]).sub(J[par[i]]).applyQuaternion(this.R[par[i]]).add(this.P[par[i]]); }
  // довернуть кость (и всё, что на ней) в осях человека: turn('spine_02', кватернион)
  turn(name, q) { const {I, par} = this.pack, r = I[name], on = new Set([r]); this.R[r].premultiply(q); for (let i = r + 1; i < par.length; i++) if (on.has(par[i])) { on.add(i); this.R[i].premultiply(q); } this.fk(r + 1); }
  // дотянуться концом руки или ноги до точки W (в осях человека): reach('hand_r', W, {pole: куда смотрит локоть или колено, rot: поворот кисти})
  reach(end, W, {pole, rot} = {}) {
    const {I} = this.pack, s = end.slice(-1), leg = end[0] === 'f', u = I[(leg ? 'thigh_' : 'upperarm_') + s], l = I[(leg ? 'calf_' : 'lowerarm_') + s], h = I[end], J = this.M.J, S = this.P[u]; pole = pole || (leg ? Z : e6.set(s === 'l' ? .6 : -.6, -1, -.2)); const la = J[l].distanceTo(J[u]), lb = J[h].distanceTo(J[l]), was = Q().copy(this.R[l]);
    e1.subVectors(W, S); let d = e1.length(); const m = (la + lb) * .998, w = V().copy(W); if (d > m) { e1.multiplyScalar(m / d); d = m; w.copy(S).add(e1); } const c = Math.max(-1, Math.min(1, (la * la + d * d - lb * lb) / (2 * d * la))), k = Math.sqrt(1 - c * c); e1.divideScalar(d); e2.copy(pole).addScaledVector(e1, -pole.dot(e1)).normalize(); const E = this.P[l]; E.copy(S).addScaledVector(e1, la * c).addScaledVector(e2, la * k); e3.subVectors(E, S); e4.subVectors(w, E); e5.copy(e2); if (!leg) e5.negate();
    const x1 = V().subVectors(J[l], J[u]), x2 = V().subVectors(J[h], J[l]); turn(this.R[u], x1, Z, e3, e5); turn(this.R[l], x2, Z, e4, e5); this.P[h].copy(w); if (rot) this.R[h].copy(rot); else this.R[h].premultiply(was.invert().premultiply(this.R[l])); if (leg) this.fk(h + 1);
    if (rot && !leg) { q3.copy(this.R[l]).invert().premultiply(rot); const t = 2 * Math.atan2(q3.x, q3.w); this.R[l].multiply(q3.setFromAxisAngle(X, Math.atan2(Math.sin(t), Math.cos(t)) * .5)); }
  }
  // где сейчас точка кости в осях человека; прикрепить вещь: attach(mesh, 'Head')
  bone(name, out = V()) { return out.copy(this.P[this.pack.I[name]]); }
  attach(o, name) { (this.things = this.things || []).push([o, this.pack.I[name], o.position.clone(), o.quaternion.clone()]); this.g.add(o); }
  // каждый кадр; after(person) - место для turn и reach поверх движения
  update(dt, after) { const T0 = this.tracks; for (const t of T0) t.t += dt * t.speed; const top = T0.at(-1); if (top && top.w < 1) { top.w = Math.min(1, top.w + dt / Math.max(.001, top.fade)); } if (top && top.w >= 1) T0.splice(0, T0.length - 1);
    if (top) { const list = []; let left = 1; for (let i = T0.length - 1; i >= 0; i--) { const t = T0[i], w = i ? left * t.w : left; list.push([t.name, t.t / this.pack.clips[t.name].len, w]); left -= w; } this.mix(list); } if (after) after(this); this.flush(); }
  done() { const t = this.tracks.at(-1); return !!t && t.t >= this.pack.clips[t.name].len; }
  flush() { const bm = this.sk.boneMatrices, J = this.M.J; for (let i = 0; i < J.length; i++) { m1.makeRotationFromQuaternion(this.R[i]); e6.copy(J[i]).applyQuaternion(this.R[i]).negate().add(this.P[i]); m1.setPosition(e6); m1.toArray(bm, i * 16); } this.fresh = true; if (this.things) for (const [o, i, p, q] of this.things) { o.position.copy(p).applyQuaternion(this.R[i]).add(this.P[i]); o.quaternion.copy(this.R[i]).multiply(q); } }
  dispose() { this.sk.dispose(); }
}
