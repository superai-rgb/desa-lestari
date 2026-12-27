import * as THREE from 'three';
import { hidupkan, uDunia } from '../renderer/bahan';
import type { Zona, Rect } from './zona';
import type { Padat } from '../renderer/padat';

/** Nilai permukaan: 0 bukan jalan, 1 tanah, 2 aspal, 3 cor, 4 paving, 5 trotoar, 6 kerikil rel. */
export const M = { kosong: 0, tanah: 1, aspal: 2, cor: 3, paving: 4, trotoar: 5, kerikil: 6 };
const TEPI = 18;

/** Marka, kanstin, polisi tidur, pagar jembatan, rel, dan kabel listrik. Semuanya geometri sungguhan supaya tajam di zoom berapa pun. */
export class Kota {
  grup = new THREE.Group(); private p: number[] = []; private c: number[] = [];
  private petak(x0: number, z0: number, x1: number, z1: number, w: string, y = 0.018) { if (x1 <= x0 || z1 <= z0) return; const k = new THREE.Color(w); this.p.push(x0, y, z0, x0, y, z1, x1, y, z1, x0, y, z0, x1, y, z1, x1, y, z0); for (let i = 0; i < 6; i++) this.c.push(k.r, k.g, k.b); }
  constructor(z: Zona, muka: (x: number, y: number) => number, air: (x: number, y: number) => boolean, P: Padat, tiang: [number, number][]) {
    const aspal = (z.muka ?? []).filter((m) => m[0] === 'aspal').map((m) => m[1]), di = (r: Rect, x: number, y: number, t = 0) => x > r[0] - t && x < r[0] + r[2] + t && y > r[1] - t && y < r[1] + r[3] + t;
    for (const r of aspal) { // garis tengah putus-putus dan garis tepi
      const datar = r[2] >= r[3], a = datar ? r[0] : r[1], n = datar ? r[2] : r[3], batasAkhir = datar ? z.w : z.h, mulai = a <= 0 ? -TEPI : a, akhir = a + n >= batasAkhir ? batasAkhir + TEPI : a + n, t = datar ? r[1] + r[3] / 2 : r[0] + r[2] / 2, lain = aspal.filter((o) => o !== r), kena = (u: number, v: number) => { const x = datar ? u : v, y = datar ? v : u; return lain.some((o) => di(o, x, y, 0.35)) || (z.zebra ?? []).some((o) => di(o, x, y, 0.7)); };
      const seg = (u0: number, u1: number, v: number, tb: number, w: string) => (datar ? this.petak(u0, v - tb, u1, v + tb, w) : this.petak(v - tb, u0, v + tb, u1, w));
      for (let u = mulai + 0.6; u < akhir - 1; u += 2.3) if (![u, u + 0.6, u + 1.2].some((q) => kena(q, t))) seg(u, u + 1.2, t, 0.055, '#e9e6da');
      for (const v of [datar ? r[1] + 0.3 : r[0] + 0.3, datar ? r[1] + r[3] - 0.3 : r[0] + r[2] - 0.3]) for (let u = mulai; u < akhir; u += 0.5) { const s = v < t ? -0.6 : 0.6, x = datar ? u + 0.25 : v + s, y = datar ? v + s : u + 0.25, k = muka(Math.floor(x), Math.floor(y)); if (kena(u + 0.25, v) || k === M.aspal || k === M.cor || k === M.paving || k === M.tanah) continue; seg(u, u + 0.5, v, 0.035, '#d9d5c8'); }
    }
    for (const [x, y, w, h] of z.zebra ?? []) { const n = Math.round((h > w ? h : w) / 0.62); for (let i = 0; i < n; i++) { const d = ((h > w ? h : w) / n) * i + 0.12; if (h > w) this.petak(x, y + d, x + w, y + d + 0.34, '#f3f0e6'); else this.petak(x + d, y, x + d + 0.34, y + h, '#f3f0e6'); } if (h > w) { this.petak(x - 0.62, y + 0.1, x - 0.44, y + h / 2, '#f3f0e6'); this.petak(x + w + 0.44, y + h / 2, x + w + 0.62, y + h - 0.1, '#f3f0e6'); } }
    for (const [x, y, w, h] of z.polisi ?? []) for (let i = 0; i < h / 0.5; i++) P.kotak(x, y + i * 0.5, w, 0.5, 0.075, i % 2 ? '#24262a' : '#e8b52c', i % 2 ? '#24262a' : '#e8b52c');
    // kanstin hitam putih di perbatasan aspal dengan trotoar atau rumput
    for (let y = -16; y < z.h + 9; y++) for (let x = -TEPI; x < z.w + TEPI; x++) if (muka(x, y) === M.aspal) for (const [i, j] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { const k = muka(x + i, y + j); if (air(x + i, y + j)) { const X = i < 0 ? x : i > 0 ? x + 0.8 : x, Y = j < 0 ? y : j > 0 ? y + 0.8 : y; P.kotak(X, Y, i ? 0.2 : 1, j ? 0.2 : 1, 0.5, '#d9d4c6', '#f1ede0'); continue; } if (k !== M.kosong && k !== M.trotoar) continue;
      for (const q of [0, 0.5]) { const w = (x + y + q * 2) % 2 ? '#2a2c30' : '#efece2'; if (j) P.kotak(x + q, j < 0 ? y - 0.02 : y + 0.86, 0.5, 0.16, 0.13, w, w); else P.kotak(i < 0 ? x - 0.02 : x + 0.86, y + q, 0.16, 0.5, 0.13, w, w); } }
    // pagar jembatan untuk jalan cor dan tanah di atas air
    for (let y = -2; y < z.h + 2; y++) for (let x = 0; x < z.w; x++) { const k = muka(x, y); if (k !== M.cor && k !== M.tanah) continue; for (const j of [-1, 1]) if (air(x, y + j)) P.kotak(x, j < 0 ? y : y + 0.82, 1, 0.18, 0.46, k === M.cor ? '#c9c4b6' : '#7a5230', k === M.cor ? '#e6e1d2' : '#a8764a'); }
    if (z.rel) { const r = z.rel, x0 = -34, x1 = z.w + 34, lintas = (x: number) => aspal.some((o) => o[3] > o[2] && x > o[0] - 0.3 && x < o[0] + o[2] + 0.3); for (let x = x0; x < x1; x += 0.62) if (!lintas(x)) P.kotak(x, r - 0.95, 0.3, 1.9, 0.07, '#5a4636', '#7a6350'); for (const q of [-0.55, 0.55]) P.kotak(x0, r + q - 0.05, x1 - x0, 0.1, 0.13, '#8d9499', '#d6dce0'); for (const o of aspal) if (o[3] > o[2]) for (const q of [-1.2, -0.42, 0.68]) P.kotak(o[0], r + q, o[2], q === -0.42 ? 0.84 : 0.5, 0.1, '#6a6c70', '#84868a'); }
    if (this.p.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(this.p.length).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); const m = new THREE.Mesh(g, hidupkan(new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), { kunci: 'marka', fAkhir: ' if (ns(vW.xz*7.) + ns(vW.xz*2.3)*.5 > 1.17) discard; outgoingLight *= 1. - uBasah*.22;' })); m.receiveShadow = true; m.frustumCulled = false; this.grup.add(m); }
    // kabel: tiga jalur kendur, tidak pernah benar-benar rapi
    const bahan = new THREE.MeshBasicMaterial({ color: '#1d1b20', fog: true }); for (let i = 0; i + 1 < tiang.length; i++) { const [a, b] = tiang[i], [c, d] = tiang[i + 1]; if (Math.hypot(c - a, d - b) > 17) continue; for (const [o, t, l] of [[-0.55, 5.05, 0.55], [0.1, 5.05, 0.8], [0.6, 5.0, 0.62], [0.05, 4.35, 1.15], [0.12, 4.3, 0.85]]) { const s = Math.abs(c - a) > Math.abs(d - b), P2 = Array.from({ length: 9 }, (_, k) => { const u = k / 8; return new THREE.Vector3(a + (c - a) * u + (s ? 0 : o), t - Math.sin(u * Math.PI) * l, b + (d - b) * u + (s ? 0.05 : 0)); }); this.grup.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P2), 14, 0.016, 3), bahan)); } }
  }
}
/** Kolam cahaya di bawah lampu dan obor saat gelap. */
export function kolamCahaya(api: { x: number; z: number; t: number }[]) {
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uMalam: uDunia.uMalam, uHujan: uDunia.uHujan }, vertexShader: 'varying vec2 vU; varying float vL; void main(){ vU=uv*2.-1.; vL = instanceMatrix[1][1]; vec3 p = vec3(instanceMatrix[3].x+position.x*instanceMatrix[0][0], .03, instanceMatrix[3].z+position.z*instanceMatrix[2][2]); gl_Position = projectionMatrix*viewMatrix*vec4(p,1.); }', fragmentShader: 'varying vec2 vU; varying float vL; uniform float uMalam,uHujan; void main(){ float r=length(vU); float a=pow(max(0.,1.-r),1.7); vec3 c = vL>1.5 ? vec3(1.,.76,.44)*.27 : vec3(1.,.52,.20)*.34*(1.-uHujan); gl_FragColor=vec4(c*a*smoothstep(.12,.5,uMalam),1.); }' }), Math.max(1, api.length));
  const q = new THREE.Matrix4(); api.forEach((a, i) => { const l = a.t > 3, s = l ? 9.5 : 5.4; q.makeScale(s, l ? 2 : 1, s * 0.92); q.setPosition(a.x, 0, a.z + (l ? 0.3 : 0.1)); m.setMatrixAt(i, q); }); m.count = api.length; m.renderOrder = 2; m.frustumCulled = false; return m;
}
