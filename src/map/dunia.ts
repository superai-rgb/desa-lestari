import * as THREE from 'three';
import { Aset } from '../assets/aset';
import { Billboard } from '../renderer/billboard';
import { Tanah, type SumberTanah } from '../renderer/tanah';
import { Padat } from '../renderer/padat';
import { permukaanAir, airTerjun, genangan } from '../renderer/air';
import { uDunia } from '../renderer/bahan';
import { Kota, M, kolamCahaya } from './kota';
import { acakan } from '../core/util';
import { ZONA, type Zona, type Rect } from './zona';
import type { Desa } from '../gameplay/desa';
import type { Panggung } from '../renderer/panggung';

export const J = { rumput: 0, jalan: 1, air: 2, pasir: 3, lantai: 4, tebing: 5, dermaga: 6 };
export type Titik = { x: number; y: number; r: number; nama: string; aksi: string; data?: any };
const TANGGA_RUMAH = ['rumah_gadang', 'joglo', 'rumah_panggung', 'rumah_desa'];
const kosong = (p: string) => (p.startsWith('tanaman/sawit') ? 6 : p.startsWith('tanaman') ? 4 : p.startsWith('pohon/beringin') ? 7 : p.startsWith('pohon') ? 5 : p.startsWith('bangunan') ? 6 : p.includes('batu') || p.includes('tunggul') || p.includes('semak') ? 4 : 3);
const di = (a: Rect, x: number, y: number) => x >= a[0] && x < a[0] + a[2] && y >= a[1] && y < a[1] + a[3];

/** Satu zona yang sedang dimuat: tanah, bangunan, pohon, tabrakan, dan titik interaksi. */
export class Dunia {
  z!: Zona; sel!: Uint8Array; tanah!: Tanah; titik: Titik[] = []; api: { x: number; z: number; t: number }[] = []; muka!: Uint8Array; jemuran: { x: number; y: number }[] = []; hujan = false; punyaAir = false;
  /** Kotak padat yang bergerak: kendaraan, kereta, palang. */
  gerak: Rect[] = [];
  plasma: { id: string; x: number; y: number }[] = []; cari: { id: string; x: number; y: number; p: string }[] = []; rintangan: { id: string; x: number; y: number; j: string }[] = [];
  private grup = new THREE.Group(); private diam: Billboard[] = []; ubahan?: Billboard; private ubahanB?: Billboard; private padat3?: Padat; private hash = new Map<number, { x: number; y: number; r: number; b?: Rect }[]>();
  kotor = true;
  constructor(private aset: Aset, private desa: Desa, private pg: Panggung) { pg.scene.add(this.grup); }

  jenis(x: number, y: number) {
    const z = this.z; if (z.dalam && (x < 0 || y < 0 || x >= z.w || y >= z.h)) return -1;
    return this.sel[Math.max(0, Math.min(z.h - 1, y)) * z.w + Math.max(0, Math.min(z.w - 1, x))];
  }
  mukaDi(x: number, y: number) { const z = this.z; if (z.dalam) return 0; return this.muka[Math.max(0, Math.min(z.h - 1, y)) * z.w + Math.max(0, Math.min(z.w - 1, x))]; }
  private jalanTaruh = new Set<string>();
  /** Bahan mentah untuk shader tanah: di mana jalan, pasir, air, dan lahan. */
  private sumberTanah(musim: string): SumberTanah {
    const z = this.z, L = this.desa.s.lahan, kebun = z.id === 'kebun', ada = (x: number, y: number) => kebun && !!L[`${x},${y}`];
    return { w: z.w, h: z.h, dalam: !!z.dalam, lantai: z.lantai, musim,
      muka: (x, y) => this.mukaDi(x, y),
      r: (x, y) => ((this.jenis(x, y) === J.jalan && this.mukaDi(x, y) === M.tanah) || this.jalanTaruh.has(`${x},${y}`) || ada(x, y) ? 1 : 0),
      g: (x, y) => (z.alas === 'pasir' ? (y < -2 ? 0 : 1) : this.jenis(x, y) === J.pasir ? 1 : 0), b: (x, y) => (this.jenis(x, y) === J.air || (this.jenis(x, y) === J.dermaga && (z.id !== 'pantai' || y >= 18)) ? 1 : 0),
      lahan: () => (kebun ? Object.keys(L).map((k) => { const [x, y] = k.split(',').map(Number), p = this.desa.gambarPetak(x, y)[1].replace(/^web\/images\/|\.png$/g, ''); return { x, y, p, sawah: L[k].jenis === 'sawah' }; }) : []), larang: (x, y) => ada(x, y) || this.jenis(x, y) === J.tebing };
  }

  private solid(x: number, y: number, r: number, b?: Rect) {
    const a = b ?? [x - r, y - r, r * 2, r * 2], o = { x, y, r, b };
    for (let j = Math.floor(a[1]) - 1; j <= a[1] + a[3] + 1; j++) for (let i = Math.floor(a[0]) - 1; i <= a[0] + a[2] + 1; i++) { const k = (j + 50) * 1000 + i + 50; (this.hash.get(k) ?? this.hash.set(k, []).get(k)!).push(o); }
  }
  /** Apakah lingkaran radius r di (x, y) bebas dari benda padat, air, dan tebing? */
  bebas(x: number, y: number, r: number) {
    const z = this.z; if (x < -0.6 || y < -0.6 || x > z.w + 0.6 || y > z.h + 0.6) return false;
    if (z.dalam && (x < r + 0.1 || x > z.w - r - 0.1 || y < 0.9)) return false;
    for (const [i, j] of [[-r, -r], [r, -r], [-r, r], [r, r]]) { const t = this.jenis(Math.floor(x + i), Math.floor(y + j)); if (t === J.air || t === J.tebing) return false; }
    for (const g of this.gerak) if (x + r > g[0] && x - r < g[0] + g[2] && y + r > g[1] && y - r < g[1] + g[3]) return false;
    for (const s of this.hash.get((Math.floor(y) + 50) * 1000 + Math.floor(x) + 50) ?? []) {
      if (s.b) { if (x + r > s.b[0] && x - r < s.b[0] + s.b[2] && y + r > s.b[1] && y - r < s.b[1] + s.b[3]) return false; }
      else if ((x - s.x) ** 2 + ((y - s.y) * 1.25) ** 2 < (s.r + r) ** 2) return false;
    }
    return true;
  }
  /** Petak kebun yang boleh dicangkul atau ditaruhi benda. */
  petakBebas = (x: number, y: number, kecualiLahan = false) => {
    const z = this.z; if (z.id !== 'kebun' || x < 1 || y < 1 || x >= z.w - 1 || y >= z.h - 1 || this.jenis(x, y) !== J.rumput) return false;
    if (this.jalanTaruh.has(`${x},${y}`) || (kecualiLahan && this.desa.s.lahan[`${x},${y}`])) return false;
    return this.bebas(x + 0.5, y + 0.5, 0.3);
  };

  async muat(id: string) {
    this.bersih(); const z = (this.z = ZONA[id]), s = this.desa.s, musim = this.desa.time.seasons[s.waktu.musim];
    this.sel = new Uint8Array(z.w * z.h).fill(z.alas === 'pasir' ? J.pasir : z.alas === 'lantai' ? J.lantai : J.rumput);
    const isi = (a: Rect, v: number, elips = false) => { for (let y = Math.max(0, a[1]); y < Math.min(z.h, a[1] + a[3]); y++) for (let x = Math.max(0, a[0]); x < Math.min(z.w, a[0] + a[2]); x++) if (!elips || ((x + 0.5 - a[0] - a[2] / 2) / (a[2] / 2)) ** 2 + ((y + 0.5 - a[1] - a[3] / 2) / (a[3] / 2)) ** 2 <= 1) this.sel[y * z.w + x] = v; };
    z.pasir?.forEach((a) => isi(a, J.pasir)); z.air?.forEach((a) => isi(a, J.air)); z.kolam?.forEach((a) => isi(a, J.air, true)); z.jalan?.forEach((a) => isi(a, J.jalan)); this.muka = new Uint8Array(z.w * z.h); z.jalan?.forEach(([x, y, w, h]) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < z.w && j < z.h) this.muka[j * z.w + i] = M.tanah; });
    for (const [m, a] of z.muka ?? []) { isi(a, J.jalan); for (let j = Math.max(0, a[1]); j < Math.min(z.h, a[1] + a[3]); j++) for (let i = Math.max(0, a[0]); i < Math.min(z.w, a[0] + a[2]); i++) this.muka[j * z.w + i] = M[m]; } z.tebing?.forEach(([x, y, w, h]) => isi([x, y, w, h], J.tebing)); z.dermaga?.forEach((a) => isi(a, J.dermaga));
    if (!z.dalam && z.alas === 'rumput' && id !== 'hutan') { const t: number[] = []; for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) if (!this.muka[y * z.w + x] && this.sel[y * z.w + x] === J.rumput && [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]].some(([i, j]) => x + i >= 0 && y + j >= 0 && x + i < z.w && y + j < z.h && this.muka[(y + j) * z.w + x + i] === M.aspal)) t.push(y * z.w + x); t.forEach((k) => { this.muka[k] = M.trotoar; this.sel[k] = J.jalan; }); }
    this.punyaAir = !!(z.air || z.kolam); uDunia.uSungai.value.set(...(z.sungai ? ([z.sungai[0], z.sungai[1], z.sungai[0] + z.sungai[2], z.sungai[1] + z.sungai[3]] as [number, number, number, number]) : ([0, 0, -1, -1] as [number, number, number, number]))); this.gerak = [];
    this.jalanTaruh = new Set(id === 'kebun' ? s.taruh.filter((t: any) => t.k === 'jalan').map((t: any) => `${t.x},${t.y}`) : []);
    const alam: [string, number, number, number, number, number?][] = [], gedung: [string, number, number][] = [], alamPath = (p: string) => (p === 'pohon/sawit' ? 'tanaman/sawit/tahap_4' : p.startsWith('pohon/') ? `${p}_${musim}` : p);
    const pohon = (p: string, x: number, y: number, k = 1) => alam.push([alamPath(p), x, y, k, p.startsWith('pohon') ? (p.includes('beringin') ? 0.05 : 0.09) : 0]);

    for (const b of z.bangunan ?? []) {
      const k = b.k === 'RUMAH' ? TANGGA_RUMAH.find((r) => s.bangunan.includes(r))! : b.k; if (k === 'perahu' && !s.bangunan.includes('perahu')) continue;
      this.taruhGedung(gedung, k, b.x, b.y); if (b.ke || b.aksi) this.titik.push({ x: b.x, y: b.y + 0.75, r: 1.35, nama: b.nama!, aksi: b.ke ? 'masuk:' + b.ke : b.aksi! });
    }
    const tiang: [number, number][] = [];
    for (const b of z.benda ?? []) {
      if (b.p === 'properti/lampu_jalan') { alam.push([b.p, b.x + 0.44, b.y, 1, 0]); this.api.push({ x: b.x + 0.92, z: b.y, t: 4.4 }); this.solid(b.x, b.y - 0.1, 0.16); continue; }
      if (b.p === 'properti/tiang_listrik') tiang.push([b.x, b.y]); if (b.p === 'properti/jemuran_batik') { this.jemuran.push({ x: b.x, y: b.y }); this.solid(b.x, b.y - 0.1, 0.4); continue; }
      if (b.p === 'properti/gapura_gang') { this.solid(b.x - 2.35, b.y - 0.2, 0.35); this.solid(b.x + 2.35, b.y - 0.2, 0.35); }
      if (b.t) alam.push([b.p, b.x, b.y, b.skala ?? 1, 0, b.t]); else pohon(b.p, b.x, b.y, b.skala ?? 1); if (b.r) this.solid(b.x, b.y - 0.15, b.r * 0.8); if (b.api) this.api.push({ x: b.x, z: b.y, t: 1.6 });
      if (b.aksi) this.titik.push({ x: b.x, y: b.y, r: 1.5, nama: b.nama!, aksi: b.aksi });
    }
    for (const [k, x, y] of z.pohon ?? []) { pohon('pohon/' + k, x, y); this.solid(x, y, k === 'beringin' ? 0.8 : k === 'bambu' ? 0.7 : 0.4); this.titik.push({ x, y, r: 1.35, nama: 'Petik ' + k, aksi: 'petik:' + k }); }
    const r = acakan(id.length * 77 + id.charCodeAt(0)), lega = (x: number, y: number, d: number) => this.bebas(x, y, d) && ![[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => [J.jalan, J.dermaga, J.air].includes(this.jenis(Math.floor(x) + i, Math.floor(y) + j)));
    for (const q of z.sebar ?? []) { const ada: number[][] = []; for (let i = 0; i < q.n * 14 && ada.length < q.n; i++) { const x = q.a[0] + r() * q.a[2], y = q.a[1] + r() * q.a[3]; if (!lega(x, y, 0.6) || ada.some((o) => Math.hypot(o[0] - x, o[1] - y) < q.jarak)) continue; const p = q.p[Math.floor(r() * q.p.length)]; ada.push([x, y]); pohon(p, x, y); this.solid(x, y, p.startsWith('pohon') ? 0.45 : 0.42); } }
    if (z.plasma) { let i = 0; const [a, b, w, h] = z.plasma; for (let y = b + 2; y < b + h; y += 3.3) for (let x = a + 1 + ((i % 2) * 0); x < a + w; x += 3.3) { const X = x + (Math.round((y - b) / 3.3) % 2) * 1.6; i++; if (X > a + w || !lega(X, y, 0.8) || (z.cari && di(z.cari.a, X, y) && r() < 0.35)) continue; this.plasma.push({ id: `p${i}`, x: X, y }); this.solid(X, y, 0.42); } }
    if (z.rintangan) for (let i = 0; i < z.rintangan; i++) { const x = 2 + Math.floor(r() * (z.w - 4)), y = 12 + Math.floor(r() * (z.h - 15)), j = ['batu', 'semak', 'semak', 'tunggul'][Math.floor(r() * 4)], k = `r${i}`; if (!lega(x + 0.5, y + 0.6, 0.5) || (x > 28 && x < 36 && y > 17 && y < 30)) continue; if (!s.rintangan[k]) { this.rintangan.push({ id: k, x: x + 0.5, y: y + 0.7, j }); this.solid(x + 0.5, y + 0.6, 0.38); } }
    if (z.cari) { const q = acakan(s.waktu.hariKe * 31 + id.length), ambil: string[] = s.ambil?.h === s.waktu.hariKe ? s.ambil.k : []; for (let i = 0; i < z.cari.n; i++) { const x = z.cari.a[0] + q() * z.cari.a[2], y = z.cari.a[1] + q() * z.cari.a[3], k = `${id}${i}`; if (!this.bebas(x, y, 0.5) || ambil.includes(k) || this.cari.some((o) => Math.hypot(o.x - x, o.y - y) < 1.4)) continue; this.cari.push({ id: k, x, y, p: z.cari.t === 'tambang' ? 'properti/batu' : ['properti/semak', 'properti/tunggul'][Math.floor(q() * 2)] }); this.solid(x, y, 0.4); } }
    // barisan sawit di luar batas peta
    if (z.pagarSawit) for (let y = -20; y < z.h + 9; y += 2.9) for (let x = -20; x < z.w + 20; x += 2.9) { const X = x + (Math.round(y / 2.9) % 2) * 1.4; if (X > -1 && X < z.w + 1 && y > -0.4 && y < z.h + 1.5) continue; const t = this.jenis(Math.floor(X), Math.floor(y)), t2 = this.jenis(Math.floor(X + 1), Math.floor(y)), t3 = this.jenis(Math.floor(X - 1), Math.floor(y)); if ([t, t2, t3].some((q) => q === J.jalan || q === J.air || q === J.tebing) || (z.rel && Math.abs(y - z.rel) < 3)) continue; alam.push(['tanaman/sawit/tahap_4', X, y, 1, 0.07]); }

    if (z.id === 'pantai') { const q = acakan(9); for (let i = 0; i < 90; i++) { const x = -18 + q() * 76, y = -18 + q() * 16.4; if (Math.abs(x - 20) > 2.6) alam.push([alamPath(q() < 0.72 ? 'pohon/kelapa' : 'pohon/pisang'), x, y, 0.9 + q() * 0.25, 0.09]); } }
    if (z.id === 'gunung') { const q = acakan(4); for (let i = 0; i < 60; i++) { const kiri = q() < 0.5, x = kiri ? -1 - q() * 16 : z.w + 1 + q() * 16, y = 22 + q() * 34; alam.push([alamPath(['pohon/bambu', 'pohon/durian', 'pohon/mangga', 'pohon/beringin'][Math.floor(q() * 4)]), x, y, 1, 0.08]); } for (let x = -14; x < z.w + 14; x += 2.6) if (Math.abs(x - 23.5) > 3) alam.push([alamPath(q() < 0.5 ? 'pohon/bambu' : 'pohon/durian'), x + q(), z.h + 1.4 + q() * 2, 1, 0.08]); }
    const tex = async (g: string) => [await this.aset.tekstur(g), ...this.aset.indeks.atlas[g]] as [THREE.Texture, number, number], bay = this.pg.k.bayang > 0, basah = !z.dalam && this.pg.k.pantul, oA = { bayang: bay, pantul: basah, bulat: 0.62, tembus: true }, oB = { bayang: bay, pantul: basah, jendela: true, tembus: true };
    const [ta, tb] = await Promise.all([tex('alam'), tex('bangunan')]);
    const A = new Billboard(...ta, Math.max(1, alam.length), oA); alam.forEach(([p, x, y, k, g, t]) => A.tambah(this.aset.kotak(p), x, y, { kosong: t ? 0 : kosong(p), skala: k, goyang: g, y: t })); A.selesai();
    const B = new Billboard(...tb, Math.max(1, gedung.length), oB); gedung.forEach(([p, x, y]) => B.tambah(this.aset.kotak('bangunan/' + p), x, y, { kosong: 6 })); B.selesai();
    this.ubahan = new Billboard(...ta, 2600, oA); this.ubahanB = new Billboard(...tb, 12, oB); this.diam = [A, B]; this.grup.add(A.mesh, B.mesh, this.ubahan.mesh, this.ubahanB.mesh);
    {
      const P = (this.padat3 = new Padat());
      if (!z.dalam) { this.grup.add(new Kota(z, (x, y) => this.mukaDi(x, y), (x, y) => this.jenis(x, y) === J.air && x >= 0 && y >= 0 && x < z.w && y < z.h, P, tiang).grup); if (this.api.length) this.grup.add(kolamCahaya(this.api)); this.grup.add(genangan(z.w, z.h)); }
      if (z.dalam) { const t = z.dinding!, atas = 'ubin/dinding/papan'; P.kotak(-0.3, -0.35, z.w + 0.6, 0.55, 3.1, t, atas); P.kotak(-0.3, 0.2, 0.3, z.h - 0.2, 0.7, t, atas); P.kotak(z.w, 0.2, 0.3, z.h - 0.2, 0.7, t, atas); P.kotak(-0.3, z.h, z.w / 2 - 1.1, 0.3, 0.45, t, atas); P.kotak(z.w / 2 + 1.4, z.h, z.w / 2 - 1.1, 0.3, 0.45, t, atas); }
      z.tebing?.forEach(([x, y, w, h, t]) => { const X = x === 0 ? x - 25 : x, W = (x + w >= z.w ? x + w + 25 : x + w) - X, Y = y === 0 ? y - 14 : y; P.kotak(X, Y, W, y + h - Y, t, 'batu', `ubin/rumput/${musim}_1`); });
      z.dermaga?.forEach(([x, y, w, h]) => { P.kotak(x, y, w, h, 0.14, 'ubin/dinding/papan', 'ubin/lantai/papan_jati', 0.02); });
      await P.selesai(this.aset, this.grup, bay);
    }
    if (z.air || z.kolam) this.grup.add(permukaanAir(z.w, z.h)); if (z.terjun) this.grup.add(airTerjun(...z.terjun));
    const asap = gedung.filter(([k]) => ['dapur_mbg', 'pabrik_sawit'].includes(k)).map(([k, x, y]) => ({ x: x + (k === 'dapur_mbg' ? 1.7 : 2.1), y: 5.2, z: y })); for (const b of z.benda ?? []) if (b.p === 'properti/tungku' && !z.dalam) asap.push({ x: b.x, y: 1.1, z: b.y });
    this.pg.udara.sumber(asap, this.api); this.pg.lembap = ['hutan', 'gunung'].includes(id);
    this.tanah = await Tanah.buat(this.aset, this.sumberTanah(musim), this.pg.k, await tex('ubin')); this.grup.add(this.tanah.grup); this.kotor = true; this.gambarUbahan();
  }
  private taruhGedung(d: [string, number, number][], k: string, x: number, y: number) {
    d.push([k, x, y]); const r = this.aset.kotak('bangunan/' + k), w = (r.w / 32) * 0.88, h = Math.min(3.4, (r.h / 32) * 0.72); if (k !== 'gapura') this.solid(x, y, 0, [x - w / 2, y - h - 0.1, w, h]);
  }
  /** Benda yang bisa berubah: tanaman, pagar, plasma, rintangan. Digambar ulang hanya saat ada perubahan. */
  gambarUbahan() {
    if (!this.kotor || !this.ubahan) return; this.kotor = false; const U = this.ubahan, G = this.ubahanB!, s = this.desa.s, m = this.desa.time.seasons[s.waktu.musim]; U.mulai(); G.mulai();
    const tb = (p: string, x: number, y: number, g = 0) => U.tambah(this.aset.kotak(p), x, y, { kosong: kosong(p), goyang: g });
    this.rintangan.forEach((q) => tb('properti/' + q.j, q.x, q.y)); if (!this.hujan) this.jemuran.forEach((q) => tb('properti/jemuran_batik', q.x, q.y, 0.03)); this.cari.forEach((q) => tb(q.p, q.x, q.y)); this.plasma.forEach((q) => tb(`tanaman/sawit/tahap_${(s.plasma[q.id] || 0) <= s.waktu.hariKe ? 4 : 3}`, q.x, q.y, 0.07));
    if (this.z.id === 'kebun') {
      for (const [k, p] of Object.entries<any>(s.lahan)) if (p.tanaman) { const [x, y] = k.split(',').map(Number); tb(this.desa.crops[p.tanaman.id].stage_images[this.desa.tahapTanaman(p)].replace(/^web\/images\/|\.png$/g, ''), x + 0.5, y + 0.82, 0.05); }
      for (const t of s.taruh) { if (t.k === 'jalan') continue; if (t.b) { if (s.bangunan.includes(t.k)) G.tambah(this.aset.kotak('bangunan/' + t.k), t.x + 0.5, t.y + 1, { kosong: 6 }); else { tb('properti/papan_kayu', t.x + 0.5, t.y + 0.8); tb('properti/tunggul', t.x - 0.6, t.y + 0.5); } } else if (t.k.startsWith('pohon_')) tb(`pohon/${t.k.slice(6)}_${m}`, t.x + 0.5, t.y + 0.8, 0.08); else tb('properti/' + t.k, t.x + 0.5, t.y + 0.8); }
    }
    U.selesai(); G.selesai(); this.padatkanTaruh();
  }
  private taruhSolid = 0;
  private padatkanTaruh() { // tabrakan untuk benda yang ditaruh pemain; dibangun ulang bila jumlahnya berubah
    const s = this.desa.s; if (this.z.id !== 'kebun') return; const n = s.taruh.length * 100 + s.bangunan.length; if (n === this.taruhSolid) return; this.taruhSolid = n;
    for (const l of this.hash.values()) for (let i = l.length - 1; i >= 0; i--) if ((l[i] as any).t) l.splice(i, 1);
    this.titik = this.titik.filter((t) => !t.data?.taruh);
    for (const t of s.taruh) {
      if (t.k === 'jalan') continue; const sebelum = this.hash.size; void sebelum;
      const r = t.b ? this.aset.kotak('bangunan/' + t.k) : null, b: Rect | undefined = r ? [t.x + 0.5 - (r.w / 32) * 0.44, t.y + 0.9 - Math.min(3, (r.h / 32) * 0.7), (r.w / 32) * 0.88, Math.min(3, (r.h / 32) * 0.7)] : undefined;
      const o: any = { x: t.x + 0.5, y: t.y + 0.6, r: t.k.startsWith('pagar') ? 0.45 : 0.4, b, t: 1 }, a = b ?? [t.x, t.y, 1, 1];
      for (let j = Math.floor(a[1]) - 1; j <= a[1] + a[3] + 1; j++) for (let i = Math.floor(a[0]) - 1; i <= a[0] + a[2] + 1; i++) { const k = (j + 50) * 1000 + i + 50; (this.hash.get(k) ?? this.hash.set(k, []).get(k)!).push(o); }
      if (t.k.startsWith('pohon_')) this.titik.push({ x: o.x, y: o.y, r: 1.3, nama: 'Petik ' + t.k.slice(6), aksi: 'petik:' + t.k.slice(6), data: { taruh: 1 } });
      if (t.k === 'lumbung') this.titik.push({ x: o.x, y: t.y + 1.4, r: 1.4, nama: 'Lumbung', aksi: 'lumbung', data: { taruh: 1 } });
    }
  }
  hapusSolid(x: number, y: number) { for (const l of this.hash.values()) { const i = l.findIndex((s) => Math.abs(s.x - x) < 0.2 && Math.abs(s.y - y) < 0.2); if (i >= 0) l.splice(i, 1); } }
  tambahJalan(x: number, y: number, ada = true) { if (ada) this.jalanTaruh.add(`${x},${y}`); else this.jalanTaruh.delete(`${x},${y}`); this.tanah.ubah(x, y); }
  private bersih() {
    this.tanah?.buang(); this.diam.forEach((b) => b.buang()); this.ubahan?.buang(); this.ubahanB?.buang(); this.padat3?.buang(); this.padat3 = undefined;
    this.grup.children.slice().forEach((c: any) => { c.traverse((q: any) => { q.geometry?.dispose(); q.material?.dispose?.(); }); c.removeFromParent(); });
    this.hash.clear(); this.titik = []; this.api = []; this.jemuran = []; this.plasma = []; this.cari = []; this.rintangan = []; this.taruhSolid = 0;
  }
}
