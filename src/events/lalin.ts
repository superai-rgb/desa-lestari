import type { Game } from '../core/game';
import type { Lajur } from '../map/zona';

type Kd = { k: string; x: number; z: number; a: 1 | -1; v: number; vm: number; w: number; diam: number; henti: number; klakson: number };
const LEBAR: Record<string, number> = { motor: 1.6, mobil: 3.3, angkot: 3.3, bus: 5.8, truk: 2.4 };
/** Lalu lintas jalur kiri: kendaraan menjaga jarak, berhenti untuk pejalan kaki, dan melambat saat hujan. Di pusat desa juga ada kereta komuter dengan palang pintu. */
export class Lalin {
  kd: Kd[] = []; private jeda: number[] = []; kereta: { x: number; a: 1 | -1 } | null = null; palang = 0; private tKereta = 26; private bel = 0; readonly PANJANG = 4;
  constructor(private g: Game) {}
  mulai() { const z = this.g.dunia.z; this.kd = []; this.kereta = null; this.palang = 0; this.tKereta = 22 + Math.random() * 25; this.jeda = (z.lajur ?? []).map(() => Math.random() * 3); (z.lajur ?? []).forEach((l) => { if (Math.random() < 0.6) this.buat(l, Math.random() * z.w); }); }
  private buat(l: Lajur, x?: number) { const h = this.g.cuaca.hujan; let j = l.isi[Math.floor(Math.random() * l.isi.length)]; if (j === 'motor' && h > 0.3 && Math.random() < 0.6) j = l.isi.includes('mobil') ? 'mobil' : j; const P = (a: string[]) => a[Math.floor(Math.random() * a.length)], s = l.arah > 0 ? 'kanan' : 'kiri', k = j === 'motor' ? `kendaraan/motor_${P(['ojek', 'ibu', 'bapak'])}_${s}` : j === 'mobil' ? `kendaraan/mobil_${P(['merah', 'putih', 'hitam'])}_${s}` : j === 'truk' ? 'properti/truk_sawit' : `kendaraan/${j}_${s}`, w = LEBAR[j], X = x ?? (l.arah > 0 ? -17 : this.g.dunia.z.w + 17); if (this.kd.some((o) => o.z === l.z && Math.abs(o.x - X) < (o.w + w) / 2 + 1.4)) return; const vm = { motor: 5.6, mobil: 5.2, angkot: 4.4, bus: 4.2, truk: 3.6 }[j]! * (0.9 + Math.random() * 0.25); this.kd.push({ k, x: X, z: l.z, a: l.arah, v: vm, vm, w, diam: 0, henti: j === 'bus' || j === 'angkot' ? 1 : 0, klakson: 0 }); }
  perbarui(dt: number) {
    const g = this.g, z = g.dunia.z, p = g.pemain, w = g.desa.s.waktu, h = g.cuaca, malam = w.jam >= 21 || w.jam < 5; if (!z.lajur && !z.rel) { g.dunia.gerak = []; return; } const gerak: [number, number, number, number][] = [];
    (z.lajur ?? []).forEach((l, i) => { if ((this.jeda[i] -= dt) < 0) { this.jeda[i] = l.jeda * (0.6 + Math.random() * 0.9) * (malam ? 3.5 : w.jam >= 6 && w.jam < 9 || w.jam >= 16 && w.jam < 19 ? 0.75 : 1.1); this.buat(l); } });
    for (const k of this.kd) {
      const licin = 1 - 0.25 * h.hujan - 0.25 * h.genang; let v = k.vm * licin; const depan = k.x + (k.a * k.w) / 2, ada = (x: number, y: number, r: number) => { const d = (x - depan) * k.a; return y > k.z - 1.35 && y < k.z + 0.55 && d > -k.w - 0.2 && d < 2.1 + k.v * 0.32 + r; };
      const orang = ada(p.x, p.y, 0.4); let halang = orang || g.hewan.some((q) => ada(q.x, q.y, 0.3)) || g.npc.some((n) => ada(n.x, n.y, 0.4)); for (const o of this.kd) if (o !== k && o.z === k.z) { const d = (o.x - k.x) * k.a - (o.w + k.w) / 2; if (d > -1 && d < 1.1 + k.v * 0.4) halang = true; }
      for (const q of z.zebra ?? []) if (q[3] > q[2] && k.z > q[1] && k.z <= q[1] + q[3] + 0.4) { const d = k.a > 0 ? q[0] - 0.7 - depan : depan - (q[0] + q[2] + 0.7), nyebrang = p.x > q[0] - 0.3 && p.x < q[0] + q[2] + 0.3 && p.y > q[1] - 0.8 && p.y < q[1] + q[3] + 0.8 && !g.pindah; if (nyebrang && d > -0.4 && d < 2.6) halang = true; }
      for (const q of z.polisi ?? []) if (k.z > q[1] && k.z < q[1] + q[3] + 0.4 && Math.abs(k.x - q[0]) < k.w / 2 + 0.5) v *= 0.45;
      if (k.henti > 0 && this.halte(k)) { v = 0; k.henti -= dt * 0.4; }
      if (halang) v = 0; k.v += (v - k.v) * Math.min(1, dt * (v < k.v ? 9 : 2)); if (k.v < 0.05) k.v = 0; k.x += k.v * k.a * dt; k.diam = orang && k.v < 0.1 ? k.diam + dt : 0; k.klakson -= dt; if (k.diam > 1.1 && k.klakson < 0) { k.klakson = 3; g.suara.klakson(k.k.includes('motor')); }
      if (h.genang > 0.22 && k.v > 2 && Math.random() < dt * 9 && Math.abs(k.x - p.x) < 16) g.pg.udara.semburan(k.x - k.a * k.w * 0.3, k.z, '#c4d6e2', 5, 1.2 + h.genang, 0.1); gerak.push([k.x - k.w / 2 + 0.15, k.z - 0.95, k.w - 0.3, 0.85]);
    }
    this.kd = this.kd.filter((k) => k.x > -20 && k.x < z.w + 20);
    if (z.rel) {
      const y = z.rel; if (!this.kereta && (this.tKereta -= dt) < 0) { this.kereta = { x: 0, a: Math.random() < 0.5 ? 1 : -1 }; this.kereta.x = this.kereta.a > 0 ? -95 : z.w + 95; }
      if (this.kereta) { const t = this.kereta, L = this.PANJANG * 9; t.x += t.a * 17 * dt; const ekor = t.x - t.a * L, a = Math.min(t.x, ekor), b = Math.max(t.x, ekor), dekat = b > -58 && a < z.w + 58; this.palang += ((dekat && !(t.a > 0 ? ekor > 30 : ekor < 18) ? 1 : 0) - this.palang) * Math.min(1, dt * 5); if (this.palang > 0.3 && (this.bel -= dt) < 0) { this.bel = 0.62; g.suara.bel(); } if (b > 5 && a < 43 && Math.random() < dt * 8) g.suara.deru(); gerak.push([a, y - 1.1, b - a, 1.9]); if (p.y > y - 1.5 && p.y < y + 1.2 && p.x > a - 3 && p.x < b + 3) { p.y = p.y < y ? y - 1.55 : y + 1.25; g.ui.kabar('Hansip Tarjo menarikmu dari rel. Untung dia sedang bangun.'); } if (t.a > 0 ? ekor > z.w + 40 : ekor < -40) { this.kereta = null; this.tKereta = 45 + Math.random() * 40; } } else this.palang += -this.palang * Math.min(1, dt * 3);
      if (this.palang > 0.5) { if (p.y < y - 1.6) gerak.push([21.6, y - 1.85, 4.9, 0.3]); else if (p.y > y + 1.5) gerak.push([21.6, y + 1.7, 4.9, 0.3]); }
    }
    g.dunia.gerak = gerak;
  }
  private halte(k: Kd) { return this.g.dunia.titik.some((t) => t.aksi === 'angkot' && Math.abs(t.x - k.x) < 0.7 && Math.abs(t.y - k.z) < 3.6); }
  /** Lampu depan dan belakang untuk malam dan hujan. */
  lampu(): number[][] { const o: number[][] = []; for (const k of this.kd) { const t = k.k.includes('motor') ? 0.95 : 0.75; o.push([k.x + (k.a * k.w) / 2, t, k.z + 0.1, 1.5, 1.25, 0.8, 1.5], [k.x - (k.a * k.w) / 2, t, k.z + 0.1, 1.3, 0.12, 0.06, 0.7]); } if (this.kereta) o.push([this.kereta.x, 1.2, 39.1, 2, 1.8, 1.4, 3]); return o; }
}
