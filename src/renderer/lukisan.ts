import * as THREE from 'three';
import type { Aset } from '../assets/aset';
import { acakan } from '../core/util';
/** Tekstur alam yang dilukis saat permainan dibuka: 8x8 petak, tersambung mulus di tepinya. */
const N = 1024; type C = CanvasRenderingContext2D; type RGB = [number, number, number];
const simpan = new Map<string, Promise<THREE.Texture>>();
const css = (c: RGB, k = 1, a = 1, g: RGB = [0, 0, 0]) => `rgba(${c.map((v, i) => Math.max(0, Math.min(255, Math.round(v * k + g[i])))).join(',')},${a})`;
async function rata(aset: Aset, p: string): Promise<RGB> { const r = aset.kotak(p), k = document.createElement('canvas'); k.width = k.height = 1; const c = k.getContext('2d', { willReadFrequently: true })!; c.imageSmoothingQuality = 'high'; const m = document.createElement('canvas'); m.width = m.height = 8; const d = m.getContext('2d')!; d.drawImage(await aset.gambar(r.g), r.x + 8, r.y + 8, r.w * 2 - 16, r.h * 2 - 16, 0, 0, 8, 8); c.drawImage(m, 0, 0, 1, 1); const q = c.getImageData(0, 0, 1, 1).data; return [q[0], q[1], q[2]]; }
function ulang(c: C, x: number, y: number, r: number, f: () => void) { for (const i of [-N, 0, N]) for (const j of [-N, 0, N]) if (x + i > -r && x + i < N + r && y + j > -r && y + j < N + r) { c.save(); c.translate(x + i, y + j); f(); c.restore(); } }
export function lukis(aset: Aset, jenis: string): Promise<THREE.Texture> {
  if (!simpan.has(jenis)) simpan.set(jenis, (async () => {
    const k = document.createElement('canvas'); k.width = k.height = N; const c = k.getContext('2d')!, r = acakan(jenis.length * 91 + 3);
    const noda = (d: RGB, n: number, a: number, besar: number) => { for (let i = 0; i < n; i++) { const x = r() * N, y = r() * N, R = besar * (0.5 + r()), g = r() < 0.5 ? 0.82 : 1.16; ulang(c, x, y, R, () => { const q = c.createRadialGradient(0, 0, 0, 0, 0, R); q.addColorStop(0, css(d, g, a)); q.addColorStop(1, css(d, g, 0)); c.fillStyle = q; c.fillRect(-R, -R, R * 2, R * 2); }); } };
    if (jenis.startsWith('rumput_')) {
      const d = await rata(aset, `ubin/rumput/${jenis.slice(7)}_0`); c.fillStyle = css(d, 0.93); c.fillRect(0, 0, N, N); noda(d, 60, 0.32, 150); c.lineCap = 'round';
      for (let i = 0; i < 11000; i++) { const x = r() * N, y = r() * N, t = r(), h = 7 + r() * 13, m = (r() - 0.5) * 9; c.lineWidth = 1.4 + r() * 1.8; c.strokeStyle = t < 0.4 ? css(d, 0.76, 0.5) : t < 0.82 ? css(d, 1.12, 0.5, [6, 8, -4]) : css(d, 1.34, 0.55, [14, 14, -8]); ulang(c, x, y, 24, () => { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(m * 0.2, -h * 0.6, m, -h); c.stroke(); }); }
      for (let i = 0; i < 70; i++) { const x = r() * N, y = r() * N, w = ['#fff7ea', '#ffe27a', '#f6b8c8'][Math.floor(r() * 3)]; ulang(c, x, y, 9, () => { c.fillStyle = w; for (let q = 0; q < 5; q++) { c.beginPath(); c.arc(Math.cos(q * 1.257) * 3.4, Math.sin(q * 1.257) * 2.7, 2.5, 0, 7); c.fill(); } c.fillStyle = '#e09a2c'; c.beginPath(); c.arc(0, 0, 1.9, 0, 7); c.fill(); }); }
    } else if (jenis === 'aspal' || jenis === 'cor' || jenis === 'paving') {
      const d: RGB = jenis === 'aspal' ? [84, 87, 92] : jenis === 'cor' ? [176, 171, 160] : [168, 112, 92]; c.fillStyle = css(d); c.fillRect(0, 0, N, N); noda(d, 60, jenis === 'aspal' ? 0.22 : 0.16, 170);
      if (jenis === 'paving') { const w = 64, h = 32; for (let y = 0; y < N / h; y++) for (let x = -1; x < N / w; x++) { const X = x * w + (y % 2) * 32, k = 0.86 + r() * 0.28, e: RGB = r() < 0.16 ? [150, 146, 138] : d; for (const o of [0, N]) { c.fillStyle = css(e, k); c.beginPath(); c.roundRect(X + o + 1.6, y * h + 1.6, w - 3.2, h - 3.2, 3); c.fill(); c.fillStyle = 'rgba(255,240,220,.14)'; c.fillRect(X + o + 3, y * h + 3, w - 6, 3); c.strokeStyle = 'rgba(52,30,24,.5)'; c.lineWidth = 2; c.stroke(); } } }
      const but = jenis === 'aspal' ? 15000 : jenis === 'cor' ? 6500 : 2500; for (let i = 0; i < but; i++) { const x = r() * N, y = r() * N, q = 0.6 + r() * (jenis === 'aspal' ? 1.9 : 1.4); c.fillStyle = css(d, r() < 0.5 ? 0.7 : 1.32, jenis === 'aspal' ? 0.42 : 0.26); c.fillRect(x, y, q, q); }
      if (jenis === 'cor') { c.lineWidth = 5; for (let i = 0; i < 4; i++) { const v = i * 256 + 1; c.strokeStyle = css(d, 0.6, 0.75); c.beginPath(); c.moveTo(v, 0); c.lineTo(v, N); c.moveTo(0, v); c.lineTo(N, v); c.stroke(); c.strokeStyle = css(d, 1.2, 0.5); c.beginPath(); c.moveTo(v + 4, 0); c.lineTo(v + 4, N); c.moveTo(0, v + 4); c.lineTo(N, v + 4); c.stroke(); } for (let i = 0; i < 90; i++) { const y = r() * N, x = r() * N; c.strokeStyle = css(d, 0.92, 0.35); c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 60 + r() * 120, y + r() * 4); c.stroke(); } }
      if (jenis === 'aspal') for (let i = 0; i < 6; i++) { const x = r() * N, y = r() * N, w = 60 + r() * 130, h = 46 + r() * 80, t = r() < 0.6 ? 0.8 : 1.16; ulang(c, x, y, 220, () => { c.fillStyle = css(d, t, 0.6); c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 7); c.fill(); c.strokeStyle = css(d, 0.55, 0.5); c.lineWidth = 3; c.stroke(); }); }
      if (jenis !== 'paving') for (let i = 0; i < 9; i++) { let x = r() * N, y = r() * N, a = r() * 6.3; const T: [number, number][] = [[0, 0]]; let X = 0, Y = 0; for (let k = 0; k < 9; k++) { a += (r() - 0.5) * 1.3; X += Math.cos(a) * 17; Y += Math.sin(a) * 17; T.push([X, Y]); } ulang(c, x, y, 180, () => { c.strokeStyle = css(d, 0.52, 0.7); c.lineWidth = 2.2; c.beginPath(); T.forEach(([u, v], n) => (n ? c.lineTo(u, v) : c.moveTo(u, v))); c.stroke(); }); }
    } else {
      const pasir = jenis === 'pasir', d = await rata(aset, pasir ? 'ubin/tanah/pasir' : 'ubin/auto_jalan/15'); c.fillStyle = css(d, pasir ? 1.02 : 1); c.fillRect(0, 0, N, N); noda(d, 70, pasir ? 0.2 : 0.3, 130);
      if (pasir) { c.lineCap = 'round'; for (let i = 0; i < 420; i++) { const x = r() * N, y = r() * N, w = 40 + r() * 90, b = 5 + r() * 9; ulang(c, x, y, 160, () => { c.lineWidth = 3; c.strokeStyle = css(d, 0.88, 0.32); c.beginPath(); c.moveTo(-w / 2, 0); c.quadraticCurveTo(0, -b, w / 2, 0); c.stroke(); c.strokeStyle = css(d, 1.14, 0.4); c.beginPath(); c.moveTo(-w / 2, 3.5); c.quadraticCurveTo(0, 3.5 - b, w / 2, 3.5); c.stroke(); }); } }
      for (let i = 0; i < (pasir ? 3800 : 5200); i++) { const x = r() * N, y = r() * N, s = 0.8 + r() * 2.2; c.fillStyle = r() < 0.5 ? css(d, 0.78, 0.4) : css(d, 1.2, 0.42); c.beginPath(); c.ellipse(x, y, s * 1.4, s, r() * 3, 0, 7); c.fill(); }
      for (let i = 0; i < (pasir ? 34 : 210); i++) { const x = r() * N, y = r() * N, s = 3 + r() * r() * 12, m = r() * 3, q = 0.86 + r() * 0.4; ulang(c, x, y, 20, () => { c.rotate(m * 0.2); c.fillStyle = css(d, 0.6, 0.5); c.beginPath(); c.ellipse(0.8, s * 0.32, s * 1.08, s * 0.72, 0, 0, 7); c.fill(); c.fillStyle = pasir ? '#fff1dd' : css([172, 158, 140], q); c.beginPath(); c.ellipse(0, 0, s, s * 0.68, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,250,235,.4)'; c.beginPath(); c.ellipse(-s * 0.25, -s * 0.24, s * 0.5, s * 0.24, 0, 0, 7); c.fill(); }); }
    }
    return jadi(k);
  })());
  return simpan.get(jenis)!;
}
function jadi(k: HTMLCanvasElement) { const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }
/** Delapan rumpun: rumput pendek, rumput tinggi, bunga, pakis. Putih-keabuan; warnanya diberi shader. */
let rumpunTex: THREE.Texture | null = null;
export function rumpun() {
  if (rumpunTex) return rumpunTex; const S = 128, k = document.createElement('canvas'); k.width = S * 8; k.height = S; const c = k.getContext('2d')!, r = acakan(77); c.lineCap = 'round';
  for (let q = 0; q < 8; q++) {
    c.save(); c.translate(q * S + S / 2, S); const n = q < 3 ? 13 : q < 5 ? 17 : 9, H = q < 3 ? 62 : q < 5 ? 104 : 58;
    for (let i = 0; i < n; i++) { const x = (r() - 0.5) * 54, h = H * (0.55 + r() * 0.45), m = x * 0.55 + (r() - 0.5) * 26, w = 3.4 + r() * 3, g = c.createLinearGradient(0, 0, 0, -h), b = 150 + r() * 70; g.addColorStop(0, `rgb(${b * 0.62},${b * 0.62},${b * 0.62})`); g.addColorStop(1, `rgb(${b + 34},${b + 34},${b + 20})`); c.fillStyle = g; c.beginPath(); c.moveTo(x - w, 2); c.quadraticCurveTo(x - w * 0.6 + m * 0.2, -h * 0.6, x + m, -h); c.quadraticCurveTo(x + w * 0.9 + m * 0.25, -h * 0.55, x + w, 2); c.fill(); }
    if (q >= 5) for (let i = 0; i < 4; i++) { const x = (r() - 0.5) * 66, y = -46 - r() * 40; c.strokeStyle = '#777'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x * 0.4, 0); c.quadraticCurveTo(x * 0.6, y * 0.6, x, y); c.stroke(); c.fillStyle = ['#ff0', '#f0f', '#0ff'][q - 5]; for (let e = 0; e < 5; e++) { c.beginPath(); c.arc(x + Math.cos(e * 1.257) * 6.4, y + Math.sin(e * 1.257) * 5.6, 4.9, 0, 7); c.fill(); } c.fillStyle = '#f80'; c.beginPath(); c.arc(x, y, 3.6, 0, 7); c.fill(); }
    c.restore();
  }
  rumpunTex = new THREE.CanvasTexture(k); rumpunTex.colorSpace = THREE.SRGBColorSpace; return rumpunTex;
}
export async function ubinUlang(aset: Aset, p: string) { const r = aset.kotak(p), k = document.createElement('canvas'); k.width = r.w * 2; k.height = r.h * 2; k.getContext('2d')!.drawImage(await aset.gambar(r.g), r.x, r.y, k.width, k.height, 0, 0, k.width, k.height); return Object.assign(jadi(k), { petak: r.w / 32 }); }
