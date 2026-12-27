import type { Game } from '../core/game';
import { el, rp, batas } from '../core/util';
import { J } from '../map/dunia';
import { ZONA, URUTAN } from '../map/zona';

export type Baris = { ikon?: string; nama: string; ket?: string; kanan?: string; tombol?: { t: string; f: () => any; mati?: boolean }[] };
type Tangkap = (n: string) => boolean;

/** Semua antarmuka DOM: HUD, dialog, daftar, dan tumpukan jendela yang bisa dijelajahi papan ketik dan gamepad. */
export class Ui {
  akar = document.getElementById('ui')!; private tumpuk: { e: HTMLElement; t?: Tangkap }[] = []; private roti = el('div', { class: 'roti', 'aria-live': 'polite' });
  hud: Record<string, HTMLElement> = {}; private petaKecil!: HTMLCanvasElement; private petaDasar?: HTMLCanvasElement; private petaZona = '';
  constructor(private g: Game) { this.akar.append(this.roti); }
  get sibuk() { return this.tumpuk.length > 0; }

  buka(e: HTMLElement, t?: Tangkap) {
    const tirai = el('div', { class: 'tirai' }, e), o = { e: tirai, t }; this.akar.append(tirai); this.tumpuk.push(o); this.fokus();
    return () => { tirai.remove(); this.tumpuk = this.tumpuk.filter((x) => x !== o); this.fokus(); };
  }
  fokus() { const a = this.tumpuk.at(-1)?.e; if (a) (a.querySelector('.utama:not([disabled])') as HTMLElement ?? a.querySelector('button:not([disabled]):not(.tutup),input') as HTMLElement ?? a.querySelector('button') as HTMLElement)?.focus({ preventScroll: true }); else (document.activeElement as HTMLElement)?.blur?.(); }
  /** Arah dan tombol aksi memindahkan fokus dan menekan tombol, supaya gamepad tidak butuh tetikus. */
  tekan(n: string) {
    const a = this.tumpuk.at(-1); if (!a || a.t?.(n)) return; const b = [...a.e.querySelectorAll<HTMLElement>('button:not([disabled]),input,select,textarea')].filter((x) => x.offsetParent), i = b.indexOf(document.activeElement as HTMLElement);
    if (n === 'aksi') { if (i >= 0) b[i].click(); else b[0]?.focus(); return; } if (n === 'batal' || n === 'menu') { (a.e.querySelector('.tutup') as HTMLElement)?.click(); return; }
    if (!['atas', 'bawah', 'kiri', 'kanan'].includes(n) || !b.length) return; if (i < 0) return b[0].focus(); const r = b[i].getBoundingClientRect(), cx = r.x + r.width / 2, cy = r.y + r.height / 2; let mn = 1e9, k = -1;
    b.forEach((e, j) => { if (j === i) return; const q = e.getBoundingClientRect(), dx = q.x + q.width / 2 - cx, dy = q.y + q.height / 2 - cy, [u, v] = n === 'atas' ? [-dy, dx] : n === 'bawah' ? [dy, dx] : n === 'kiri' ? [-dx, dy] : [dx, dy]; if (u < 4) return; const d = u + Math.abs(v) * 2.4; if (d < mn) { mn = d; k = j; } });
    if (k >= 0) { b[k].focus(); b[k].scrollIntoView({ block: 'nearest' }); this.g.suara.efek('geser'); }
  }
  kabar(t: string, ikon?: string) {
    if ([...this.roti.children].some((c) => c.textContent === t)) return; const e = el('div', {}, ikon ? this.g.aset.ikon(ikon, 26) : null, el('span', {}, t)); this.roti.append(e); while (this.roti.children.length > 4) this.roti.firstChild!.remove(); setTimeout(() => e.classList.add('pergi'), 2900); setTimeout(() => e.remove(), 3300);
  }
  dialog(id: string | null, nama: string, kalimat: string[], pilihan?: string[], ekspresi = '0_netral'): Promise<number> {
    return new Promise((ya) => {
      let i = 0; const teks = el('p', { class: 'teks' }), opsi = el('div', { class: 'opsi' }), pot = el('div', { class: 'potret' }, id ? this.g.aset.ikon(`potret/${id}/${ekspresi}`, 112) : null), k = el('section', { class: 'dialog' + (id ? '' : ' tanpa'), role: 'dialog', 'aria-label': nama }, id ? pot : null, el('div', { class: 'badan' }, el('h3', {}, nama), teks, opsi)); let n = 0, tim = 0;
      const lepas = this.buka(k, (t) => { if (t === 'aksi' && n < kalimat[i].length) { n = 9999; return true; } if (t === 'batal') { tutup(pilihan ? pilihan.length - 1 : 0); return true; } return false; }); const tutup = (x: number) => { clearInterval(tim); lepas(); ya(x); };
      const lukis = () => { n = 0; clearInterval(tim); opsi.replaceChildren(); const akhir = i === kalimat.length - 1; const isi = akhir && pilihan ? pilihan.map((p, j) => el('button', { class: j ? '' : 'utama', onclick: () => tutup(j) }, p)) : [el('button', { class: 'utama', onclick: () => { if (n < kalimat[i].length) n = 9999; else if (akhir) tutup(0); else { i++; lukis(); } } }, akhir ? 'Oke' : 'Lanjut')]; opsi.append(...isi); this.fokus(); tim = window.setInterval(() => { n += 2; teks.textContent = kalimat[i].slice(0, n); if (n >= kalimat[i].length) clearInterval(tim); }, 16); };
      lukis();
    });
  }
  /** Jendela daftar serbaguna. isi() dipanggil ulang setiap selesai satu aksi. */
  daftar(judul: string, ikon: string, isi: () => { atas?: string; baris: Baris[]; bawah?: HTMLElement[] }): Promise<void> {
    return new Promise((ya) => {
      const bd = el('div', { class: 'isi' }), kaki = el('footer'), atas = el('p', { class: 'atas' }); const tutup = () => { lepas(); ya(); };
      const lukis = () => { const d = isi(), s = bd.scrollTop, fi = [...bd.querySelectorAll('button')].indexOf(document.activeElement as any); atas.textContent = d.atas ?? ''; atas.hidden = !d.atas; kaki.replaceChildren(...(d.bawah ?? [])); kaki.hidden = !d.bawah?.length;
        bd.replaceChildren(...(d.baris.length ? d.baris.map((b) => el('div', { class: 'brs' }, b.ikon ? el('div', { class: 'ik' }, this.g.aset.ikon(b.ikon, 38)) : null, el('div', { class: 'nm' }, el('b', {}, b.nama), b.ket ? el('small', {}, b.ket) : null), b.kanan ? el('span', { class: 'kn' }, b.kanan) : null, ...(b.tombol ?? []).map((t) => el('button', { disabled: t.mati, onclick: async () => { await t.f(); if (k.isConnected) lukis(); } }, t.t)))) : [el('p', { class: 'kosong' }, 'Belum ada apa-apa di sini.')])); bd.scrollTop = s; if (fi >= 0) (bd.querySelectorAll('button')[fi] as HTMLElement)?.focus({ preventScroll: true }); };
      const k = el('section', { class: 'jendela', role: 'dialog', 'aria-label': judul, onulang: () => lukis() }, el('header', {}, this.g.aset.ikon(ikon, 36), el('h2', {}, judul), el('button', { class: 'tutup', 'aria-label': 'Tutup', onclick: tutup }, '×')), atas, bd, kaki); lukis(); const lepas = this.buka(k);
    });
  }
  /** Layar gelap sebentar, dipakai saat pindah zona dan ganti hari. */
  async tirai(f: () => Promise<void> | void, teks = '') { const e = el('div', { class: 'gelap' }, el('p', {}, teks)); this.akar.append(e); await new Promise((r) => setTimeout(r, 20)); e.classList.add('ya'); await new Promise((r) => setTimeout(r, 280)); await f(); await new Promise((r) => setTimeout(r, teks ? 900 : 60)); e.classList.remove('ya'); setTimeout(() => e.remove(), 350); }

  pasangHud() {
    const g = this.g, H = this.hud, a = g.aset, mk = (k: string, c = '') => (H[k] = el('div', { class: c }));
    this.petaKecil = el('canvas', { width: 150, height: 120, class: 'peta-kecil', title: 'Buka peta', onclick: () => g.bukaPeta() }) as HTMLCanvasElement;
    const bil = (k: string, n: string) => el('div', { class: 'bilah ' + k, title: n }, el('span', {}, n), el('div', {}, (H['b' + k] = el('b'))));
    const kiri = el('div', { class: 'kiri' }, el('button', { class: 'wajah', 'aria-label': 'Menu', onclick: () => g.bukaMenu() }, (H.wajah = el('div'))), el('div', { class: 'bil' }, bil('tenaga', 'Tenaga'), bil('lelah', 'Lelah'))), kanan = el('div', { class: 'kanan' }, el('div', { class: 'jam' }, mk('cuaca', 'ic'), el('div', {}, mk('tanggal', 'tgl'), mk('waktu', 'wkt')), mk('uang', 'uang')), el('div', { class: 'bawah-jam' }, mk('zona', 'zn'), this.petaKecil));
    const joy = el('div', { class: 'joy' }, el('i')), aksi = el('div', { class: 'tb-aksi' }, (H.tbLari = el('button', { class: 'lari' }, 'Lari')), (H.tbAksi = el('button', { class: 'aksi' }, 'Aksi')));
    const alat = el('div', { class: 'alat', role: 'toolbar', 'aria-label': 'Alat' }); H.alat = alat; const misi = mk('misi', 'misi'), ajakan = mk('ajakan', 'ajakan');
    const zoom = el('div', { class: 'zoom' }, el('button', { 'aria-label': 'Perbesar', onclick: () => g.kamera.aturZoom(1.12) }, '+'), el('button', { 'aria-label': 'Perkecil', onclick: () => g.kamera.aturZoom(1 / 1.12) }, '−'));
    this.akar.prepend(el('div', { class: 'hud', id: 'hud' }, kiri, kanan, misi, ajakan, alat, joy, aksi, zoom)); void a;
    H.tbAksi.addEventListener('pointerdown', (e) => { e.preventDefault(); g.input.tekan('aksi'); }); H.tbLari.addEventListener('pointerdown', (e) => { e.preventDefault(); g.input.sentuhLari = !g.input.sentuhLari; H.tbLari.classList.toggle('ya', g.input.sentuhLari); });
    const kn = joy.firstElementChild as HTMLElement; let id = -1; const gerak = (e: PointerEvent) => { const r = joy.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.x - R) / R, y = (e.clientY - r.y - R) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } kn.style.transform = `translate(${x * R * 0.6}px,${y * R * 0.6}px)`; g.input.joy = l < 0.18 ? { x: 0, y: 0 } : { x, y }; g.input.sumber = 'sentuh'; };
    joy.addEventListener('pointerdown', (e) => { id = e.pointerId; joy.setPointerCapture(id); gerak(e); }); joy.addEventListener('pointermove', (e) => { if (e.pointerId === id) gerak(e); }); const lp = () => { id = -1; kn.style.transform = ''; g.input.joy = { x: 0, y: 0 }; }; joy.addEventListener('pointerup', lp); joy.addEventListener('pointercancel', lp);
    this.lukisAlat();
  }
  lukisAlat() {
    const g = this.g, H = this.hud; if (!H.alat) return;
    H.alat.replaceChildren(...g.ALAT.map((t, i) => { const aktif = g.G.slot === i, ik = t.k === 'benih' ? g.ikonItem('benih_' + g.G.benih) : t.k === 'pupuk' ? 'barang/pupuk' : t.k === 'tangan' ? 'ui/ikon/tas' : `alat/${t.k}_${['besi', 'tembaga', 'emas'][g.desa.s.alat[t.k] - 1]}`; const n = t.k === 'benih' ? g.desa.jumlah('benih_' + g.G.benih) : t.k === 'pupuk' ? g.desa.jumlah('pupuk') : t.k === 'gembor' ? g.desa.s.isiGembor : null;
      return el('button', { class: aktif ? 'ya' : '', title: t.n, 'aria-label': t.n, 'aria-pressed': aktif, onclick: () => g.pilihAlat(i) }, t.k === 'tangan' ? el('span', { class: 'oto' }, 'Oto') : g.aset.ikon(ik, 34), n !== null ? el('em', {}, String(n)) : null); }));
  }
  private lalu = '';
  segarkan() {
    const g = this.g, H = this.hud, s = g.desa.s, k = g.desa.kalender(); if (!H.uang) return; H.btenaga.style.width = `${(s.stamina / s.staminaMaks) * 100}%`; H.blelah.style.width = `${s.lelah}%`;
    const kunci = [k.jam, k.tanggal, g.cuaca.ikon, s.uang, g.G.misi, g.G.zona, k.hariPasar].join(); if (kunci !== this.lalu) { this.lalu = kunci; H.cuaca.replaceChildren(g.aset.ikon('ui/ikon/cuaca_' + g.cuaca.ikon, 34)); H.tanggal.textContent = `${k.hari} ${k.pasaran}, ${k.tanggal} ${k.musim}`; H.waktu.textContent = k.jam; H.uang.textContent = rp(s.uang); H.zona.textContent = ZONA[g.G.zona].nama; const m = g.misiKini(); H.misi.replaceChildren(...(m ? [el('b', {}, m.n), el('span', {}, m.t(g))] : [])); H.misi.hidden = !m; }
    this.lukisPeta();
  }
  ajakan(t: string | null) { const a = this.hud.ajakan; if (!a || a.dataset.t === (t ?? '')) return; a.dataset.t = t ?? ''; a.hidden = !t; a.replaceChildren(...(t ? [el('kbd', {}, this.g.input.sumber === 'pad' ? 'A' : 'E'), el('span', {}, t)] : [])); this.hud.tbAksi.textContent = t ? t.split(' ')[0] : 'Aksi'; }
  buangPeta() { this.petaZona = ''; }
  private lukisPeta() {
    const g = this.g, d = g.dunia, z = d.z, c = this.petaKecil.getContext('2d')!; if (!z || !d.sel) return; const u = Math.min(150 / z.w, 120 / z.h);
    if (this.petaZona !== z.id) { this.petaZona = z.id; const q = (this.petaDasar = document.createElement('canvas')); q.width = 150; q.height = 120; const x = q.getContext('2d')!, W: Record<number, string> = { [J.rumput]: '#6fae4e', [J.jalan]: '#cfa676', [J.air]: '#4a9fc0', [J.pasir]: '#ecd7a2', [J.lantai]: '#b98d5e', [J.tebing]: '#7d766c', [J.dermaga]: '#8a5a34' }; const ox = (150 - z.w * u) / 2, oy = (120 - z.h * u) / 2; x.fillStyle = '#2f5a34'; x.fillRect(0, 0, 150, 120); for (let j = 0; j < z.h; j++) for (let i = 0; i < z.w; i++) { x.fillStyle = d.muka?.[j * z.w + i] > 1 ? ['', '', '#5a5d63', '#b9b4a8', '#b98a74', '#cfc8ba', '#7c756c'][d.muka[j * z.w + i]] : W[d.sel[j * z.w + i]]; x.fillRect(ox + i * u, oy + j * u, u + 0.5, u + 0.5); } x.fillStyle = '#2f5a34'; d.plasma.forEach((p) => x.fillRect(ox + p.x * u - 1.2, oy + p.y * u - 1.2, 2.6, 2.6)); x.fillStyle = '#7a1f24'; z.bangunan?.forEach((b) => x.fillRect(ox + b.x * u - 5, oy + b.y * u - 7, 10, 7)); x.fillStyle = '#ffe28a'; z.pintu.forEach((p) => x.fillRect(ox + batas((p.a[0] + p.a[2] / 2) * u - 3, 0, z.w * u - 6), oy + batas((p.a[1] + p.a[3] / 2) * u - 3, 0, z.h * u - 6), 6, 6)); }
    c.drawImage(this.petaDasar!, 0, 0); const ox = (150 - z.w * u) / 2, oy = (120 - z.h * u) / 2; g.npc.forEach((n) => { c.fillStyle = '#fff'; c.fillRect(ox + n.x * u - 1.5, oy + n.y * u - 1.5, 3, 3); }); c.fillStyle = '#e0262a'; c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.arc(ox + g.pemain.x * u, oy + g.pemain.y * u, 3.6, 0, 7); c.fill(); c.stroke();
  }
  petaDunia() {
    const g = this.g, kini = ZONA[g.G.zona].dalam ? ZONA[g.G.zona].pintu[0].ke : g.G.zona, sel = (z: string) => ZONA[z].peta!, garis: [string, string][] = []; URUTAN.forEach((a) => ZONA[a].pintu.forEach((p) => { if (URUTAN.includes(p.ke) && a < p.ke) garis.push([a, p.ke]); })); const X = (p: number[]) => 90 + p[0] * 150, Y = (p: number[]) => 48 + p[1] * 92, NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 480 372'); svg.setAttribute('class', 'peta-dunia');
    const s = (t: string, a: Record<string, any>, isi?: string) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (isi) e.textContent = isi; svg.append(e); }; garis.forEach(([a, b]) => s('line', { x1: X(sel(a)), y1: Y(sel(a)), x2: X(sel(b)), y2: Y(sel(b)), stroke: '#4b4e54', 'stroke-width': 11, 'stroke-linecap': 'round' })); garis.forEach(([a, b]) => s('line', { x1: X(sel(a)), y1: Y(sel(a)), x2: X(sel(b)), y2: Y(sel(b)), stroke: '#f1ede0', 'stroke-width': 1.6, 'stroke-dasharray': '7 7' }));
    const orang: Record<string, string[]> = {}; Object.keys(g.WARGA).forEach((id) => { const p = g.posisi(id); if (!p?.z) return; const z = ZONA[p.z].dalam ? ZONA[p.z].pintu[0].ke : p.z; (orang[z] ??= []).push(g.nama(id)); });
    URUTAN.forEach((z) => { const p = sel(z), a = z === kini; s('rect', { x: X(p) - 66, y: Y(p) - 26, width: 132, height: 52, rx: 12, fill: a ? '#c8423a' : z === 'hutan' ? '#2f6b3a' : '#fbf0d2', stroke: '#5a2f18', 'stroke-width': 3 }); s('text', { x: X(p), y: Y(p) - 2, 'text-anchor': 'middle', fill: a || z === 'hutan' ? '#fff' : '#3b2218', 'font-size': 14, 'font-weight': 700 }, ZONA[z].nama); s('text', { x: X(p), y: Y(p) + 15, 'text-anchor': 'middle', fill: a || z === 'hutan' ? '#ffe9b8' : '#7a5a3a', 'font-size': 12 }, `${orang[z]?.length ?? 0} warga`); }); return { svg, orang };
  }
}
