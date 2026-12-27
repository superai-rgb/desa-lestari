import type { Desa } from '../gameplay/desa';
import { acakan, batas } from '../core/util';

/** Cuaca per jam. Aturan desa hanya tahu "hari ini hujan"; di sini hujannya punya jam mulai, awan yang menumpuk lebih dulu, lalu genangan yang surut perlahan. */
export class Cuaca {
  hujan = 0; awan = 0.2; basah = 0; genang = 0; keruh = 0; petir = false; mulai = 99; selesai = 99; puncak = 0; private hariJ = -1; private dasar = 0.2; private t = -1; paksa: number | null = null;
  constructor(private desa: Desa, awal?: any) { if (awal) Object.assign(this, awal); }
  simpan() { const { basah, genang, keruh, hujan, awan, t } = this as any; return { basah, genang, keruh, hujan, awan, t }; }
  private jadwal() {
    const w = this.desa.s.waktu, c = this.desa.s.cuaca, r = acakan(w.hariKe * 131 + 17); r(); this.hariJ = w.hariKe; this.petir = c === 'petir'; this.mulai = this.selesai = 99; this.puncak = 0; this.dasar = { cerah: 0.12, berawan: 0.72, hujan: 0.3, petir: 0.4 }[c as string] ?? 0.2;
    if (c === 'hujan') { const pagi = r() < 0.2; this.mulai = pagi ? 5.8 + r() : 13 + r() * 2.4; this.selesai = this.mulai + 2.6 + r() * 2.8; this.puncak = 0.55 + r() * 0.35; }
    if (c === 'petir') { this.mulai = 13.2 + r() * 1.6; this.selesai = this.mulai + 4.2 + r() * 1.8; this.puncak = 1; }
    if (c === 'berawan' && r() < 0.35) { this.mulai = 15 + r(); this.selesai = this.mulai + 1.2; this.puncak = 0.24; }
  }
  /** Majukan cuaca sampai jam permainan sekarang, termasuk setelah tidur atau melewati beberapa jam. */
  perbarui(): { mulai?: boolean; reda?: boolean } {
    const w = this.desa.s.waktu, kini = w.hariKe * 24 + (w.jam < 4 ? w.jam + 24 : w.jam) + w.menit / 60; if (this.t < 0 || kini < this.t || kini - this.t > 30) this.t = kini - 0.02; const lama = this.hujan; let n = Math.min(400, Math.ceil((kini - this.t) / 0.1)); const d = n ? (kini - this.t) / n : 0;
    for (; n > 0; n--) { this.t += d; this.langkah(this.t - Math.floor(kini / 24) * 24 < 4 ? this.t - w.hariKe * 24 : this.t - w.hariKe * 24, d); } if (this.hariJ !== w.hariKe) this.jadwal();
    return { mulai: lama < 0.06 && this.hujan >= 0.06, reda: lama >= 0.06 && this.hujan < 0.06 };
  }
  private langkah(j: number, d: number) {
    if (this.hariJ !== this.desa.s.waktu.hariKe) this.jadwal(); const naik = batas((j - this.mulai) / 0.45, 0, 1), turun = batas((this.selesai - j) / 0.9, 0, 1), siang = j > 6 && j < 17.6;
    this.hujan = this.paksa ?? this.puncak * naik * turun * (0.86 + 0.14 * Math.sin(j * 5)); if (this.hujan < 0.02) this.hujan = 0;
    const menumpuk = batas((j - this.mulai + 2.2) / 2, 0, 1) * batas((this.selesai + 1.6 - j) / 1.6, 0, 1); this.awan = this.paksa !== null ? (this.paksa > 0 ? 1 : this.dasar) : Math.max(this.dasar, menumpuk * (this.puncak > 0.3 ? 1 : 0.85));
    this.basah = batas(this.basah + d * (this.hujan > 0.04 ? 7 : siang ? -(0.75 - 0.45 * this.awan) : -0.22), 0, 1);
    this.genang = batas(this.genang + d * (this.hujan * 0.4 - 0.13 - (siang && !this.hujan ? 0.14 * (1 - this.awan) : 0)), 0, 1); this.keruh = batas(this.keruh + d * (this.hujan * 0.55 - 0.1), 0, 1);
  }
  get ikon() { return this.hujan > 0.05 ? (this.petir ? 'petir' : 'hujan') : this.awan > 0.5 ? 'berawan' : 'cerah'; }
  get prakiraan() { const j = this.desa.s.waktu.jam, p = (x: number) => `${Math.floor(x)}.${String(Math.round(((x % 1) * 60) / 15) * 15 % 60).padStart(2, '0')}`; if (this.mulai > 24) return this.dasar > 0.5 ? 'Berawan sampai malam, kemungkinan tidak hujan.' : 'Cerah. Jangan lupa topi dan air minum.'; if (j >= this.selesai) return 'Hujan sudah lewat. Hati-hati, jalan masih licin.'; if (this.hujan > 0.05) return `Hujan sampai sekitar pukul ${p(this.selesai)}.`; return `${this.petir ? 'Hujan deras disertai petir' : this.puncak < 0.3 ? 'Gerimis' : 'Hujan'} sekitar pukul ${p(this.mulai)} sampai ${p(this.selesai)}.`; }
}
