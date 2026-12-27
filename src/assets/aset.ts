import * as THREE from 'three';
export type Kotak = { g: string; x: number; y: number; w: number; h: number };
const DASAR = import.meta.env.BASE_URL;
export const url = (p: string) => DASAR + p;

/** Registry aset: path asli dari JSON sumber -> potongan atlas. Atlas dan suara dimuat saat dibutuhkan saja. */
export class Aset {
  indeks: any;
  data: any = {};
  private gbr = new Map<string, Promise<HTMLImageElement>>();
  private tks = new Map<string, Promise<THREE.Texture>>();
  dipakai = new Set<string>();
  gagal = new Set<string>();

  async mulai(kabar: (p: number, t: string) => void) {
    const j = (p: string) => fetch(url(p)).then((r) => { if (!r.ok) throw new Error(`${p}: ${r.status}`); return r.json(); });
    this.indeks = await j('atlas/index.json');
    kabar(0.15, 'Membaca data desa');
    const nama = ['engine', 'items', 'recipes', 'time', 'buildings', 'crops', 'animals', 'program', 'tokoh'];
    const isi = await Promise.all(nama.map((n) => j(`data/${n}.json`)));
    nama.forEach((n, i) => (this.data[n] = isi[i]));
    let n = 0; const awal = ['ubin', 'karakter', 'alam', 'bangunan', 'ikon'];
    await Promise.all(awal.map((g) => this.tekstur(g).then(() => kabar(0.2 + (++n / awal.length) * 0.8, 'Menata sawah dan warga'))));
  }
  ada(p: string) { return !!this.indeks.gambar['web/images/' + p + '.png']; }
  kotak(p: string): Kotak {
    const k = p.startsWith('web/') ? p : `web/images/${p}.png`, r = this.indeks.gambar[k];
    if (!r) { if (!this.gagal.has(k)) { this.gagal.add(k); console.warn('Aset tidak ada:', k); } return this.kotak('properti/papan_kayu'); }
    this.dipakai.add(k);
    return { g: this.indeks.grup[k.split('/')[2]], x: r[0], y: r[1], w: r[2], h: r[3] };
  }
  gambar(g: string) {
    if (!this.gbr.has(g)) this.gbr.set(g, new Promise((ya, tidak) => {
      const i = new Image();
      i.onload = () => i.decode().catch(() => {}).then(() => ya(i));
      i.onerror = () => { this.gagal.add(`atlas/${g}.png`); this.gbr.delete(g); tidak(new Error(`Atlas ${g} gagal dimuat`)); };
      i.src = url(`atlas/${g}.png`);
    }));
    return this.gbr.get(g)!;
  }
  tekstur(g: string) {
    if (!this.tks.has(g)) this.tks.set(g, this.gambar(g).then((i) => {
      const t = new THREE.Texture(i);
      t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true;
      return t;
    }));
    return this.tks.get(g)!;
  }
  /** Elemen DOM berisi satu gambar dari atlas, dengan lebar w piksel CSS. */
  ikon(p: string, w = 32, kelas = '') {
    const r = this.kotak(p), [W, H] = this.indeks.atlas[r.g], k = w / (r.w * 2), e = document.createElement('i');
    e.className = 'gbr ' + kelas;
    Object.assign(e.style, { width: `${w}px`, height: `${r.h * 2 * k}px`, backgroundImage: `url("${url(`atlas/${r.g}.png`)}")`, backgroundSize: `${W * k}px ${H * k}px`, backgroundPosition: `${-r.x * k}px ${-r.y * k}px` });
    return e;
  }
  laporan() {
    const semua = Object.keys(this.indeks.gambar);
    return { total: semua.length, dipakai: this.dipakai.size, belumDipakai: semua.filter((k) => !this.dipakai.has(k)), gagal: [...this.gagal] };
  }
}
