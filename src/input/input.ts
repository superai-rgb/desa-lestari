import { TOMBOL_AWAL, GAMEPAD } from '../config/konfig';

/** Papan ketik, gamepad, dan sentuhan dilebur jadi satu arah (x, y) plus tombol bernama. */
export class Input {
  tombol: Record<string, string[]>;
  x = 0; y = 0; tahan = new Set<string>(); sumber = 'papan';
  private kunci = new Set<string>(); private padLalu: boolean[] = []; private antre: string[] = [];
  joy = { x: 0, y: 0 }; sentuhLari = false;
  constructor() {
    this.tombol = structuredClone(TOMBOL_AWAL);
    try { Object.assign(this.tombol, JSON.parse(localStorage.getItem('dl-tombol') || '{}')); } catch { /* penyimpanan tertutup */ }
    const ketik = (e: Event) => /INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement)?.tagName || '');
    addEventListener('keydown', (e) => {
      if (ketik(e)) return; this.sumber = 'papan';
      const n = this.nama(e.code); if (n || /^Digit/.test(e.code)) e.preventDefault();
      if (e.repeat) return; this.kunci.add(e.code); if (n) this.antre.push(n); if (/^Digit\d/.test(e.code)) this.antre.push('slot' + e.code.slice(5));
    });
    addEventListener('keyup', (e) => this.kunci.delete(e.code)); addEventListener('blur', () => this.kunci.clear());
  }
  nama(kode: string) { return Object.keys(this.tombol).find((k) => this.tombol[k].includes(kode)); }
  simpan() { try { localStorage.setItem('dl-tombol', JSON.stringify(this.tombol)); } catch { /* abaikan */ } }
  tekan(n: string) { this.antre.push(n); }
  ambil() { const a = this.antre; this.antre = []; return a; }
  perbarui() {
    const h = (n: string) => this.tombol[n].some((k) => this.kunci.has(k)); this.tahan.clear();
    let x = (h('kanan') ? 1 : 0) - (h('kiri') ? 1 : 0), y = (h('bawah') ? 1 : 0) - (h('atas') ? 1 : 0);
    if (h('lari') || this.sentuhLari) this.tahan.add('lari'); if (h('aksi')) this.tahan.add('aksi');
    const p = [...(navigator.getGamepads?.() || [])].find((q) => q?.connected);
    if (p) {
      const [ax, ay] = p.axes; if (Math.hypot(ax, ay) > 0.22) { x = ax; y = ay; this.sumber = 'pad'; }
      const kini = p.buttons.map((b) => b.pressed);
      for (const [n, i] of Object.entries(GAMEPAD)) {
        if (kini[i] && !this.padLalu[i]) { this.antre.push(n); this.sumber = 'pad'; }
        if (kini[i]) { if (n === 'kiri') x = -1; if (n === 'kanan') x = 1; if (n === 'atas') y = -1; if (n === 'bawah') y = 1; if (n === 'lari' || n === 'aksi') this.tahan.add(n); }
      }
      this.padLalu = kini;
    }
    if (this.joy.x || this.joy.y) { x = this.joy.x; y = this.joy.y; }
    const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } this.x = x; this.y = y; // diagonal tidak lebih cepat
  }
}
