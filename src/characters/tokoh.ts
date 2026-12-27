import type { Dunia } from '../map/dunia';
import { GERAK } from '../config/konfig';
export type Arah = 'bawah' | 'atas' | 'kiri' | 'kanan';
export const VEK: Record<Arah, [number, number]> = { bawah: [0, 1], atas: [0, -1], kiri: [-1, 0], kanan: [1, 0] };
export const arahDari = (x: number, y: number, lama: Arah): Arah => (!x && !y ? lama : Math.abs(x) > Math.abs(y) * 1.05 ? (x < 0 ? 'kiri' : 'kanan') : y < 0 ? 'atas' : 'bawah');

/** Bergerak dengan geser di sepanjang dinding. Mengembalikan jarak tempuh. */
export function geser(d: Dunia, o: { x: number; y: number }, dx: number, dy: number, r = GERAK.radius) {
  const a = o.x, b = o.y; if (dx && d.bebas(o.x + dx, o.y, r)) o.x += dx; if (dy && d.bebas(o.x, o.y + dy, r)) o.y += dy;
  return Math.hypot(o.x - a, o.y - b);
}

export class Pemain {
  x = 40.5; y = 12; arah: Arah = 'bawah'; jarak = 0; bergerak = false; private langkah = 0;
  alat: { k: string; t: number; n: number } | null = null; senang = 0;
  constructor(public tokoh: string) {}
  perbarui(dt: number, d: Dunia, x: number, y: number, lari: boolean, lelah: boolean, langkah: (k: string) => void) {
    this.senang = Math.max(0, this.senang - dt);
    if (this.alat) { this.alat.t += dt; if (this.alat.t > 0.42) this.alat = null; this.bergerak = false; return; }
    const v = (lari ? GERAK.lari : GERAK.jalan) * (lelah ? 0.7 : 1) * dt; this.arah = arahDari(x, y, this.arah);
    const m = x || y ? geser(d, this, x * v, y * v) : 0; this.bergerak = m > 0.001; this.jarak = this.bergerak ? this.jarak + m : 0;
    if (this.bergerak && (this.langkah += m) > 1.15) { this.langkah = 0; langkah(d.z.dalam || d.jenis(Math.floor(this.x), Math.floor(this.y)) === 6 ? 'langkah_kayu' : 'langkah_tanah'); }
  }
  ayun(k: string, n: number) { this.alat = { k, t: 0, n }; }
  /** Nama gambar dan jumlah piksel kosong di bawah kaki. */
  gambar(): [string, number] {
    const p = `karakter/${this.tokoh}/`;
    if (this.alat) return [`${p}${this.alat.k}_${this.arah}_${Math.min(this.alat.n - 1, Math.floor((this.alat.t / 0.42) * this.alat.n))}`, 12];
    if (this.senang) return [p + 'senang', 3];
    return [`${p}jalan_${this.arah}_${this.bergerak ? Math.floor(this.jarak * 3.1) % 4 : 0}`, 3];
  }
  depan(j = 0.85) { const [a, b] = VEK[this.arah]; return { x: this.x + a * j, y: this.y + b * j }; }
}

export class Npc {
  arah: Arah = 'bawah'; jarak = 0; bergerak = false; tuju: { x: number; y: number } | null = null; pergi = false; macet = 0; private t = Math.random() * 4;
  constructor(public id: string, public x: number, public y: number) {}
  perbarui(dt: number, bicara: boolean) {
    this.bergerak = false; if (bicara) return;
    if (this.tuju) {
      const dx = this.tuju.x - this.x, dy = this.tuju.y - this.y, l = Math.hypot(dx, dy); if (l < 0.12) { this.tuju = null; if (!this.pergi) this.arah = 'bawah'; return; }
      const v = Math.min(l, 2.1 * dt); this.x += (dx / l) * v; this.y += (dy / l) * v; this.arah = arahDari(dx, dy, this.arah); this.jarak += v; this.bergerak = true;
    } else if ((this.t -= dt) < 0) { this.t = 3 + Math.random() * 6; this.arah = (['bawah', 'bawah', 'kiri', 'kanan'] as Arah[])[Math.floor(Math.random() * 4)]; }
  }
  hadap(x: number, y: number) { this.arah = arahDari(x - this.x, y - this.y, this.arah); }
  gambar(malam: boolean) { return this.id === 'tarjo' && !this.bergerak && malam === false ? 'karakter/tarjo/tidur' : `karakter/${this.id}/jalan_${this.arah}_${this.bergerak ? Math.floor(this.jarak * 3.4) % 4 : 0}`; }
}

export class Hewan {
  arah: Arah = 'kiri'; private t = Math.random() * 3; private v = 0; private j = 0; aksi: 'jalan' | 'makan' | 'tidur' | 'diam' = 'diam';
  constructor(public k: string, public x: number, public y: number, private rumah: { x: number; y: number }, private jauh: number, public i = -1) {}
  perbarui(dt: number, d: Dunia, malam: boolean) {
    if (malam) { this.aksi = 'tidur'; if (this.arah !== 'kiri' && this.arah !== 'kanan') this.arah = 'kiri'; return; }
    if ((this.t -= dt) < 0) { this.t = 1.5 + Math.random() * 4; const q = Math.random(); this.aksi = q < 0.5 ? 'jalan' : q < 0.8 ? 'makan' : 'diam'; this.arah = (['bawah', 'atas', 'kiri', 'kanan'] as Arah[])[Math.floor(Math.random() * 4)]; if (Math.hypot(this.x - this.rumah.x, this.y - this.rumah.y) > this.jauh) this.arah = arahDari(this.rumah.x - this.x, this.rumah.y - this.y, this.arah); if (this.aksi === 'makan' && (this.arah === 'atas' || this.arah === 'bawah')) this.arah = 'kiri'; }
    this.v += dt; if (this.aksi === 'jalan') { const [a, b] = VEK[this.arah], m = geser(d, this, a * dt * 0.9, b * dt * 0.9, 0.3); this.j += m; if (!m) this.t = 0; }
  }
  gambar() { return `hewan/${this.k}/` + (this.aksi === 'makan' ? `makan_${this.arah}_${Math.floor(this.v * 2.4) % 2}` : this.aksi === 'tidur' ? `tidur_${this.arah}` : `jalan_${this.arah}_${this.aksi === 'jalan' ? Math.floor(this.j * 5) % 4 : 0}`); }
}
