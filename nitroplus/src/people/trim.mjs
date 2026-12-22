// node trim.mjs вход.bin выход.bin Движение1 Движение2 ... - оставляет только названные движения
import fs from 'fs'; const [, , src, out, ...keep] = process.argv, b = fs.readFileSync(src), n = b.readUInt32LE(0), h = JSON.parse(b.subarray(4, 4 + n)), st = (3 + h.bones.length * 4) * 2, a0 = 4 + n, rest = b.subarray(a0 + (h.anim + 3 & ~3)), clips = {}, parts = []; let off = 0;
for (const k of keep) { const c = h.clips[k]; if (!c) throw Error('нет движения ' + k); const p = b.subarray(a0 + c.off * 2, a0 + c.off * 2 + c.n * st); clips[k] = {...c, off: off / 2}; off += p.length; parts.push(p); }
let head = Buffer.from(JSON.stringify({...h, clips, anim: off})); head = Buffer.concat([head, Buffer.alloc((4 - (head.length + 4) % 4) % 4, 32)]); const l = Buffer.alloc(4); l.writeUInt32LE(head.length);
fs.writeFileSync(out, Buffer.concat([l, head, ...parts, Buffer.alloc((4 - off % 4) % 4), rest])); console.log(out, (fs.statSync(out).size / 1024).toFixed(0) + ' КБ');
