import * as THREE from 'three';
import { Aset } from '../assets/aset';
import { Panggung } from '../renderer/panggung';
import { Billboard } from '../renderer/billboard';
import { Kamera } from '../camera/kamera';
import { Dunia, J, type Titik } from '../map/dunia';
import { ZONA, masuk, tepiJalan } from '../map/zona';
import { Cuaca } from '../events/cuaca';
import { Lalin } from '../events/lalin';
import { nyalakanPantulan } from '../renderer/billboard';
import { Pemain, Npc, Hewan, VEK } from '../characters/tokoh';
import { Desa } from '../gameplay/desa';
import { MISI } from '../gameplay/misi';
import { Aksi } from '../gameplay/aksi';
import { WARGA } from '../dialogue/warga';
import { Input } from '../input/input';
import { Suara } from '../audio/suara';
import { Ui } from '../ui/ui';
import { simpanan } from '../save/simpan';
import { GERAK } from '../config/konfig';
import { acakan, rp } from './util';

export type Simpanan = { v: number; desa: string; G: any; kapan: number };
const EFEK = 700;

export class Game {
  aset = new Aset(); desa!: Desa; pg!: Panggung; kamera = new Kamera(); dunia!: Dunia; pemain!: Pemain; input = new Input(); suara = new Suara(); ui!: Ui; aksi!: Aksi; cuaca!: Cuaca; lalin!: Lalin;
  npc: Npc[] = []; hewan: Hewan[] = []; WARGA = WARGA; bicara: Npc | null = null;
  /** Keadaan di luar aturan desa: posisi, misi, rekor minigame. */
  G: any; main = false; private bb: Record<string, Billboard> = {}; private sorot!: THREE.Mesh; private hantu: { k: string; ok: boolean; x: number; y: number; lebar?: number; ya: (v: any) => void } | null = null;
  jatuh: { k: string; x: number; y: number; t: number; vx: number; vy: number }[] = []; private lalu = 0; private simpanT = 0; private menitLalu = -1; pindah = false; fps = 60;
  ALAT = [{ k: 'tangan', n: 'Otomatis: panen, siram, tanam, atau cangkul sesuai petaknya' }, { k: 'cangkul', n: 'Cangkul' }, { k: 'gembor', n: 'Gembor' }, { k: 'arit', n: 'Arit' }, { k: 'palu', n: 'Palu' }, { k: 'kapak', n: 'Kapak' }, { k: 'joran', n: 'Joran' }, { k: 'benih', n: 'Benih (ketuk lagi untuk memilih)' }, { k: 'pupuk', n: 'Pupuk' }, { k: 'garu', n: 'Garu: ratakan petak kosong' }];

  awalG(tokoh = 'bayu') { return { tokoh, nama: '', zona: 'dalam_rumah', x: 5, y: 5, misi: 0, slot: 0, benih: 'padi', bendera: {}, rekor: {}, main: {}, hadiah: {} }; }
  async mulai(kanvas: HTMLCanvasElement, kabar: (p: number, t: string) => void) {
    await this.aset.mulai(kabar); const mutu = this.mutuAwal(); this.pg = new Panggung(kanvas, mutu);
    this.desaBaru(); this.ui = new Ui(this); this.aksi = new Aksi(this);
    const t = async (g: string, n: number) => { const b = new Billboard(await this.aset.tekstur(g), ...(this.aset.indeks.atlas[g] as [number, number]), n, g === 'ikon' ? { kontak: false } : { bayang: this.pg.k.bayang > 0, pantul: this.pg.k.pantul && (g === 'karakter' || g === 'hewan'), bulat: g === 'hewan' ? 0.35 : g === 'karakter' ? 0.3 : 0 }); this.bb[g] = b; this.pg.scene.add(b.mesh); };
    await t('karakter', 60); await t('hewan', 150); await t('ikon', EFEK); await t('alam', 40); await t('bangunan', 2);
    this.sorot = new THREE.Mesh(new THREE.RingGeometry(0.6, 0.7, 4, 1, Math.PI / 4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff3bf', transparent: true, opacity: 0.85, depthWrite: false, depthTest: false })); this.sorot.renderOrder = 6; this.sorot.position.y = 0.03; this.sorot.visible = false; this.pg.scene.add(this.sorot);
    const uk = () => { const w = kanvas.clientWidth || innerWidth, h = kanvas.clientHeight || innerHeight; this.pg.ukuran(w, h); this.kamera.ukuran(w, h); }; uk(); new ResizeObserver(uk).observe(kanvas);
    addEventListener('pointerdown', () => this.suara.bangun()); addEventListener('keydown', () => this.suara.bangun()); addEventListener('wheel', (e) => { if (!this.ui.sibuk) this.kamera.aturZoom(e.deltaY < 0 ? 1.07 : 1 / 1.07); }, { passive: true });
    kanvas.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && this.main && !this.ui.sibuk) this.klik(e, kanvas); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && this.main) this.simpan('otomatis'); });
    this.pg.saatBerat = () => { this.aturMutu(this.pg.mutu === 'tinggi' ? 'sedang' : 'rendah'); this.ui.kabar('Mutu gambar diturunkan supaya permainan lancar. Bisa diubah di Setelan'); };
    this.pg.saatPetir = () => setTimeout(() => this.suara.efek('petir', 0.85 + Math.random() * 0.3), 350);
    requestAnimationFrame(this.putar);
  }
  private mutuAwal() { try { const m = localStorage.getItem('dl-mutu'); if (m) return m; } catch { /* abaikan */ } return matchMedia('(pointer: coarse)').matches || (navigator.hardwareConcurrency || 4) < 4 ? 'sedang' : 'tinggi'; }
  async aturMutu(m: string) { try { localStorage.setItem('dl-mutu', m); } catch { /* abaikan */ } this.pg.aturMutu(m); for (const [k, b] of Object.entries(this.bb)) b.mesh.castShadow = this.pg.k.bayang > 0 && k !== 'ikon'; await this.dunia.muat(this.G.zona); }

  private desaBaru() { this.desa = new Desa(structuredClone(this.aset.data)); this.desa.s.mode = 1; this.G = this.awalG(); this.cuaca = new Cuaca(this.desa); this.lalin ??= new Lalin(this); this.dunia?.tanah && (this.dunia as any).bersih(); this.dunia = new Dunia(this.aset, this.desa, this.pg); this.desa.bolehPetak = (x: number, y: number) => !!this.desa.s.lahan[`${x},${y}`] || this.dunia.petakBebas(x, y); }
  /** Desa yang hidup sebagai latar layar judul. */
  async latarJudul() { this.pemain = new Pemain('sekar'); this.desa.s.waktu.jam = 16; this.desa.s.waktu.menit = 40; this.G.zona = 'pusat'; await this.keZona('pusat', 24, 19.4, false); }
  async permainanBaru(tokoh: string) { this.desaBaru(); this.G = this.awalG(tokoh); this.desa.tambahBarang('benih_padi', 6); await this.masukDunia(); }
  async buka(d: Simpanan) { this.desaBaru(); const r = this.desa.buka(d.desa); if (!r.ok) return r; this.G = { ...this.awalG(), ...d.G }; this.cuaca = new Cuaca(this.desa, d.G.air); await this.masukDunia(); return r; }
  private async masukDunia() { this.pemain = new Pemain(this.G.tokoh); this.pemain.x = this.G.x; this.pemain.y = this.G.y; if (!this.ui.hud.uang) this.ui.pasangHud(); this.ui.hud.wajah.replaceChildren(this.aset.ikon(`potret/${this.G.tokoh}/0_netral`, 58)); this.ui.lukisAlat(); await this.keZona(this.G.zona, this.G.x, this.G.y, false); this.main = true; document.body.classList.add('main'); }
  async simpan(slot = 'otomatis') { this.G.x = this.pemain.x; this.G.y = this.pemain.y; this.G.air = this.cuaca.simpan(); await simpanan.tulis(slot, { v: 1, desa: this.desa.simpan(), G: structuredClone(this.G), kapan: Date.now() } as Simpanan); }

  // ---------- zona, warga, hewan
  async keZona(id: string, x: number, y: number, tirai = true) {
    if (this.pindah) return; this.pindah = true;
    const f = async () => {
      this.G.zona = id; await this.dunia.muat(id); this.pemain.x = x; this.pemain.y = y; this.jatuh = []; const z = ZONA[id]; this.pg.dalam = !!z.dalam;
      for (let r = 0; r < 4 && !this.dunia.bebas(this.pemain.x, this.pemain.y, GERAK.radius); r += 0.5) for (let a = 0; a < 6.3; a += 0.8) if (this.dunia.bebas(x + Math.cos(a) * r, y + Math.sin(a) * r, GERAK.radius)) { this.pemain.x = x + Math.cos(a) * r; this.pemain.y = y + Math.sin(a) * r; r = 9; break; }
      this.kamera.batasPeta(z.w, z.h, z.dalam ? 'dalam' : id === 'kebun' ? 'kebun' : 'jelajah'); this.kamera.perbarui(1, this.pemain.x, this.pemain.y, true); this.dunia.tanah.perbarui(this.kamera.fokus.x, this.kamera.fokus.z); this.ui.buangPeta(); this.isiWarga(true); this.isiHewan(); this.lalin.mulai(); this.dunia.hujan = this.cuaca.hujan > 0.06; this.aturMusik(); this.kotor();
    };
    try { if (tirai) await this.ui.tirai(f); else await f(); } finally { this.pindah = false; }
  }
  kotor() { this.dunia.kotor = true; }
  nama(id: string) { return this.aset.data.tokoh[id]?.nama ?? id; }
  ikonItem(k: string) { return this.desa.item(k).icon.replace(/^web\/images\/|\.png$/g, ''); }
  /** Lokasi warga menurut jadwalnya sekarang. */
  posisi(id: string): { z: string | null; x: number; y: number } | null { const j = WARGA[id]?.j; if (!j) return null; const h = this.desa.s.waktu.jam; let p = j.at(-1)!; for (const q of j) if (q[0] <= h) p = q; const [x, y] = p[1] ? tepiJalan(p[1], p[2], p[3]) : [p[2], p[3]]; return { z: p[1], x, y }; }
  private isiWarga(baru = false) {
    if (baru) this.npc = []; const id0 = this.G.zona, z = ZONA[id0];
    for (const id of Object.keys(WARGA)) {
      const p = this.posisi(id)!, n = this.npc.find((q) => q.id === id), sini = p.z === id0;
      if (sini && !n) { const m = new Npc(id, p.x, p.y); if (!baru && z.pintu[0]) { const d = z.pintu[0].a; m.x = Math.max(0.6, Math.min(z.w - 0.6, d[0] + d[2] / 2)); m.y = Math.max(0.6, Math.min(z.h - 0.6, d[1] + d[3] / 2)); m.tuju = { x: p.x, y: p.y }; } this.npc.push(m); }
      else if (sini && n && !n.tuju && Math.hypot(n.x - p.x, n.y - p.y) > 0.5) n.tuju = { x: p.x, y: p.y };
      else if (!sini && n && !n.pergi) { n.pergi = true; const d = z.pintu.map((q) => [q.a[0] + q.a[2] / 2, q.a[1] + q.a[3] / 2]).sort((a, b) => Math.hypot(a[0] - n.x, a[1] - n.y) - Math.hypot(b[0] - n.x, b[1] - n.y))[0]; n.tuju = { x: d[0], y: d[1] }; }
    }
    if (id0 === 'hutan' && (this.G.bendera.brondolHari ?? -1) !== this.desa.s.waktu.hariKe && !this.npc.some((n) => n.id === 'brondol')) { const r = acakan(this.desa.s.waktu.hariKe * 97 + 5); for (let i = 0; i < 60; i++) { const x = 4 + r() * 40, y = 4 + r() * 32; if (this.dunia.bebas(x, y, 0.5) && this.dunia.jenis(Math.floor(x), Math.floor(y)) === J.rumput && Math.hypot(x - 23, y - 19) > 9) { this.npc.push(new Npc('brondol', x, y)); break; } } }
  }
  isiHewan() {
    this.hewan = []; const z = this.G.zona, tb = (k: string, x: number, y: number, j: number, i = -1) => { for (let n = 0; n < 12; n++) { const X = x + (Math.random() - 0.5) * j, Y = y + (Math.random() - 0.5) * j; if (this.dunia.bebas(X, Y, 0.35)) { this.hewan.push(new Hewan(k, X, Y, { x, y }, j, i)); return; } } };
    if (z === 'kebun') { this.desa.s.hewan.forEach((h: any, i: number) => { const a = this.desa.animals[h.id], t = this.desa.s.taruh.find((q: any) => q.k === a.building) ?? { x: 30, y: 16 }; tb(h.umur < a.grow_days && a.young ? a.young : a.key, t.x, t.y + 4, 6, i); }); tb('kucing', 43, 12.5, 3); }
    if (z === 'pusat') { tb('kucing', 14, 23, 5); tb('merpati', 24, 23, 5); tb('merpati', 26, 24, 5); tb('merpati', 23, 21, 5); tb('ayam_jago', 38, 24, 6); }
    if (z === 'hunian') { tb('anjing', 25, 21, 6); tb('ayam_betina', 12, 24, 5); tb('anak_ayam', 12.5, 24, 5); tb('anak_ayam', 13, 24, 5); }
    if (z === 'unggas') for (let i = 0; i < 14; i++) tb(['ayam_betina', 'ayam_betina', 'anak_ayam', 'bebek', 'ayam_jago'][i % 5], 26, 22, 11); if (z === 'ternak') { for (let i = 0; i < 4; i++) tb('sapi', 14, 26, 12); for (let i = 0; i < 4; i++) tb('domba', 22, 25, 12); for (let i = 0; i < 3; i++) tb('kambing', 10, 23, 9); tb('kerbau', 27, 28, 6); } if (z === 'hutan') tb('kucing', 30, 18.6, 4); if (z === 'pantai') tb('anjing', 12, 15, 6);
  }
  aturMusik() { if (!this.main && !this.G) return; const s = this.desa.s, z = ZONA[this.G.zona], basah = this.cuaca.hujan > 0.05, malam = s.waktu.jam >= 18 || s.waktu.jam < 5; this.suara.musik(z.id === 'tambang' ? 'web/audio/musik/malam_purnama.wav' : z.id === 'pusat' && !malam ? 'web/audio/musik/pasar_desa.wav' : this.desa.musik()); this.suara.suasana(basah ? 'web/audio/suasana/hujan.wav' : malam && !z.dalam ? 'web/audio/suasana/malam_jangkrik.wav' : null); if (basah) this.suara.kerasLatar((z.dalam ? 0.22 : 0.3) + (z.dalam ? 0.1 : 0.5) * this.cuaca.hujan); }

  // ---------- misi, waktu
  misiKini() { return MISI[this.G.misi]; }
  private periksaMisi() { const m = this.misiKini(); if (!m || !m.selesai(this)) return; this.G.misi++; this.desa.s.uang += m.hadiah; if (m.barang) this.desa.tambahBarang(...m.barang); this.suara.efek('naik_level'); this.pemain.senang = 1.2; this.ui.kabar(`Misi selesai: ${m.n}. Hadiah ${rp(m.hadiah)}`, 'barang/koin'); if (!this.misiKini()) this.ui.dialog('lurah', 'Pak Darmo', ['Warga sekalian, hari ini saya tidak akan pidato panjang.', 'Terima kasih sudah membuat desa ini hidup lagi. Tepuk tangan, dan jangan panik.'], undefined, '1_senang'); }
  /** Terima hasil majunya jam. Kalau pemain begadang, hari berganti. */
  async waktuMaju(r: any) { if (r?.pingsan) await this.hariBaru(r, 'Kamu tertidur di jalan. Hansip Tarjo mengantar pulang, sambil tidur juga.'); }
  async hariBaru(r: any, teks?: string) {
    const k = this.desa.kalender(); await this.ui.tirai(async () => { this.pindah = false; await this.keZona('dalam_rumah', 4.4, 3.4, false); await this.simpan('otomatis'); }, teks ?? `${k.hari} ${k.pasaran}, ${k.tanggal} ${k.musim}`); this.suara.efek('ayam_berkokok');
    if (k.hariPasar) this.ui.kabar('Hari pasar Pon: harga jual naik 20 persen', 'barang/koin'); const n = Math.round(this.desa.s.kaliSawit * 100); this.ui.kabar(`Harga sawit hari ini ${n} persen dari harga dasar`, 'hasil/sawit');
    for (const q of r.kabar ?? []) { if (q.jenis === 'layu') this.ui.kabar(`${this.desa.crops.find((c: any) => c.key === q.tanaman).name} layu karena ganti musim`); if (q.jenis === 'bangunan') this.ui.kabar(`${this.desa.buildings.find((b: any) => b.key === q.bangunan).name} selesai dibangun`, 'ui/ikon/peta'); if (q.jenis === 'festival') this.ui.kabar(`Hari ini ${k.festival.name}. Datang ke Papan Acara di pusat desa`, 'barang/angklung'); if (q.jenis === 'shu') this.ui.kabar(`SHU koperasi cair: ${rp(q.jumlah)}`, 'barang/kartu_koperasi'); if (q.jenis === 'basi') this.ui.kabar('Menu MBG kemarin tidak diantar, jadi kompos', 'barang/pupuk'); }
  }

  // ---------- menaruh benda
  taruh(k: string): Promise<{ x: number; y: number } | null> { return new Promise((ya) => { this.hantu = { k, ok: false, x: 0, y: 0, ya }; this.ui.kabar('Jalan ke tempat yang diinginkan, tekan aksi untuk menaruh, Esc untuk batal'); }); }
  private cekTaruh() {
    const h = this.hantu!, besar = !(h.k.startsWith('pagar') || h.k === 'jalan' || h.k.startsWith('pohon_')), w = besar ? Math.ceil(this.aset.kotak('bangunan/' + h.k).w / 64) : 0, p = this.pemain, [a, b] = VEK[p.arah], d = besar ? { x: p.x + a * (w + 1.2), y: p.y + (b < 0 ? -1.4 : b > 0 ? 4.4 : 1.2) } : p.depan(0.9); h.x = Math.floor(d.x); h.y = Math.floor(d.y); h.lebar = w * 2 + 1; h.ok = this.G.zona === 'kebun';
    if (besar) { for (let j = -3; j <= 1; j++) for (let i = -w; i <= w; i++) if (!this.dunia.petakBebas(h.x + i, h.y + j, true)) h.ok = false; if (Math.abs(this.pemain.x - h.x) < w && this.pemain.y < h.y + 0.9 && this.pemain.y > h.y - 3) h.ok = false; } else if (!this.dunia.petakBebas(h.x, h.y, true)) h.ok = false;
  }

  // ---------- masukan
  pilihAlat(i: number) { if (this.G.slot === i && this.ALAT[i].k === 'benih') this.aksi.pilihBenih(); this.G.slot = i; this.suara.efek('geser'); this.ui.lukisAlat(); }
  bukaMenu(tab = 0) { if (this.main && !this.ui.sibuk) this.aksi.menu(tab); }
  bukaPeta() { if (this.main && !this.ui.sibuk) this.aksi.peta(); }
  private klik(e: PointerEvent, c: HTMLCanvasElement) { const r = c.getBoundingClientRect(), v = new THREE.Vector2(((e.clientX - r.x) / r.width) * 2 - 1, -((e.clientY - r.y) / r.height) * 2 + 1), rc = new THREE.Raycaster(); rc.setFromCamera(v, this.kamera.cam); const p = new THREE.Vector3(); if (!rc.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), p)) return; const dx = p.x - this.pemain.x, dy = p.z - this.pemain.y; if (Math.hypot(dx, dy) < 2.4 && Math.hypot(dx, dy) > 0.2) this.pemain.arah = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'kiri' : 'kanan') : dy < 0 ? 'atas' : 'bawah'; this.tekanAksi(); }
  /** Titik interaksi terdekat di depan pemain: warga, ternak, benda, atau pohon. */
  incar(): { nama: string; f: () => void; x: number; y: number } | null {
    const p = this.pemain, d = p.depan(0.6); let mn = 9, h: any = null; const cek = (x: number, y: number, r: number, nama: string, f: () => void, bobot = 0) => { const a = Math.hypot(x - d.x, y - d.y), b = Math.hypot(x - p.x, y - p.y); if (b > r + 0.35) return; if (a + bobot < mn) { mn = a + bobot; h = { nama, f, x, y }; } };
    for (const n of this.npc) if (!n.pergi) cek(n.x, n.y, GERAK.jangkauan, n.id === 'brondol' ? 'Sapa buah itu' : `Bicara: ${this.nama(n.id)}`, () => this.aksi.bicara(n), -0.35);
    for (const w of this.hewan) if (w.i >= 0) cek(w.x, w.y, 1.3, `Urus ${this.desa.s.hewan[w.i]?.nama}`, () => this.aksi.ternak(w), -0.15); else if (w.k === 'kucing') cek(w.x, w.y, 1.1, 'Elus kucing', () => { this.suara.efek('kucing'); this.ui.kabar('Kucingnya menerima elusan. Tanpa janji apa-apa.'); this.desa.s.lelah = Math.max(0, this.desa.s.lelah - 1); }, 0.3);
    for (const t of this.dunia.titik) if (!t.aksi.startsWith('petik') || this.aksi.bisaPetik(t.aksi.slice(6))) cek(t.x, t.y, t.r, t.aksi.startsWith('masuk') ? `Masuk ${t.nama}` : t.nama, () => this.aksi.titik(t as Titik), t.aksi.startsWith('petik') ? 0.3 : 0);
    const hr = this.desa.s.waktu.hariKe; for (const q of this.dunia.plasma) if ((this.desa.s.plasma[q.id] || 0) <= hr) cek(q.x, q.y, 1.45, 'Panen tandan', () => this.aksi.plasma(q)); for (const q of this.dunia.cari) cek(q.x, q.y, 1.35, this.dunia.z.id === 'tambang' ? 'Pecah batu' : 'Cari di semak', () => this.aksi.cari(q)); for (const q of this.dunia.rintangan) cek(q.x, q.y, 1.3, { batu: 'Pecah batu', tunggul: 'Belah tunggul', semak: 'Tebas semak' }[q.j]!, () => this.aksi.bersih(q));
    return h;
  }
  tekanAksi() {
    if (this.ui.sibuk || this.pindah || this.pemain.alat) return; if (this.hantu) { const h = this.hantu; if (!h.ok) { this.suara.efek('batal'); this.ui.kabar(h.lebar && h.lebar > 1 ? `Butuh lahan kosong ${h.lebar} kali 5 petak. Bersihkan batu dan semaknya dulu` : 'Tidak bisa ditaruh di sini'); return; } this.hantu = null; h.ya({ x: h.x, y: h.y }); return; }
    const t = this.incar(), alat = this.ALAT[this.G.slot].k; if (t && !(['cangkul', 'gembor', 'benih', 'garu', 'pupuk'].includes(alat) && t.nama.startsWith('Petik'))) return t.f(); this.aksi.pakai(alat);
  }
  private masukan() {
    for (const n of this.input.ambil()) {
      if (this.ui.sibuk) { this.ui.tekan(n); continue; } if (!this.main) continue; if (n === 'aksi') this.tekanAksi(); else if (n === 'batal') { if (this.hantu) { const h = this.hantu; this.hantu = null; h.ya(null); } else this.bukaMenu(); } else if (n === 'menu') this.bukaMenu(); else if (n === 'peta') this.bukaPeta(); else if (n === 'alatMaju') this.pilihAlat((this.G.slot + 1) % 10); else if (n === 'alatMundur') this.pilihAlat((this.G.slot + 9) % 10); else if (n === 'dekat') this.kamera.aturZoom(1.12); else if (n === 'jauh') this.kamera.aturZoom(1 / 1.12); else if (n.startsWith('slot')) this.pilihAlat((+n.slice(4) + 9) % 10);
    }
  }

  // ---------- perulangan utama
  private putar = (now: number) => { requestAnimationFrame(this.putar); const dt = Math.min(0.05, (now - this.lalu) / 1000 || 0.016); this.fps += (1 / Math.max(0.001, (now - this.lalu) / 1000) - this.fps) * 0.05; this.lalu = now; this.langkah(dt); };
  langkah(dt: number, gambar = true) {
    this.input.perbarui(); this.masukan(); if (!this.dunia?.tanah || !this.pemain) return; const s = this.desa.s, p = this.pemain, jeda = this.ui.sibuk || this.pindah || !this.main;
    if (!jeda) {
      const r = this.desa.perbarui(dt * 1000); if (r.pingsan) this.waktuMaju(r); this.ubahCuaca(this.cuaca.perbarui()); this.lalin.perbarui(dt); const menit = s.waktu.jam * 60 + s.waktu.menit; if (menit !== this.menitLalu) { this.menitLalu = menit; if (menit % 10 === 0) { this.isiWarga(); this.periksaMisi(); } if (menit % 60 === 0 || (this.cuaca.hujan && menit % 10 === 0)) this.aturMusik(); }
      p.perbarui(dt, this.dunia, this.input.x, this.input.y, this.input.tahan.has('lari'), s.lelah > 85, (k) => { this.suara.efek(k); if (!this.dunia.z.dalam) this.jejak(p.x, p.y); }); for (const q of this.dunia.z.pintu) if (p.x > q.a[0] && p.x < q.a[0] + q.a[2] && p.y > q.a[1] && p.y < q.a[1] + q.a[3]) { this.keluarPintu(q); break; }
      for (let i = this.jatuh.length - 1; i >= 0; i--) { const j = this.jatuh[i]; j.t += dt; if (j.t < 0.45) { j.x += j.vx * dt; j.y += j.vy * dt; } else if (Math.hypot(j.x - p.x, j.y - p.y) < 0.75) { this.jatuh.splice(i, 1); this.desa.tambahBarang(j.k); this.suara.efek('pilih', 1.2); this.ui.kabar(`+1 ${this.desa.item(j.k).name}`, this.ikonItem(j.k)); } }
      if ((this.simpanT += dt) > 45) { this.simpanT = 0; this.simpan('otomatis'); }
    } else p.bergerak = false;
    const malam = s.waktu.jam >= 20 || s.waktu.jam < 5; for (const n of this.npc) n.perbarui(dt, this.bicara === n || jeda); this.npc = this.npc.filter((n) => !(n.pergi && !n.tuju)); for (const h of this.hewan) if (!jeda) h.perbarui(dt, this.dunia, malam);
    this.kamera.bidik = this.bicara; const kv = p.bergerak ? VEK[p.arah] : [0, 0]; this.kamera.lirik = { x: kv[0] * 1.1, y: kv[1] * 0.9 }; this.kamera.perbarui(dt, p.x, p.y); this.dunia.tanah.perbarui(this.kamera.fokus.x, this.kamera.fokus.z); this.dunia.gambarUbahan();
    document.body.classList.toggle('jalan', p.bergerak); nyalakanPantulan(!this.dunia.z.dalam && (this.dunia.punyaAir || this.cuaca.genang > 0.04)); this.gambarGerak(malam); this.pg.perbarui(dt, this.kamera.cam, this.kamera.fokus, { jam: this.jamHalus(), langit: this.cuaca, jalanKaki: p.bergerak, musim: this.desa.musim, zona: this.G.zona, pemain: p, api: this.dunia.api }); if (this.main) this.ui.segarkan(); if (gambar) { this.pg.jagaLaju(); this.pg.gambar(this.kamera.cam); }
  }
  /** Hujan mulai atau reda: tanaman tersiram, jemuran diangkat, warga membuka payung. */
  private ubahCuaca(u: { mulai?: boolean; reda?: boolean }) {
    if (!u.mulai && !u.reda) return; this.dunia.hujan = !!u.mulai; this.kotor(); this.aturMusik();
    if (u.mulai) { let n = 0; for (const p of Object.values<any>(this.desa.s.lahan)) if (!p.basah) { p.basah = true; n++; } this.dunia.tanah.ulang(); this.ui.kabar(n ? 'Hujan turun. Tanamanmu ikut tersiram' : 'Hujan turun. Jemuran diangkat dulu', 'ui/ikon/cuaca_hujan'); } else this.ui.kabar(this.cuaca.genang > 0.45 ? 'Hujan reda, tapi jalan masih tergenang' : 'Hujan reda', 'ui/ikon/cuaca_berawan');
  }
  /** Debu, helai rumput, pasir, atau percik di bawah kaki. */
  private jejak(x: number, y: number) { const j = this.dunia.jenis(Math.floor(x), Math.floor(y)), basah = this.cuaca.genang > 0.15 || this.cuaca.hujan > 0.05, keras = this.dunia.mukaDi(Math.floor(x), Math.floor(y)) > 1, lari = this.input.tahan.has('lari'); if (keras && !basah) return; this.pg.udara.semburan(x, y + 0.05, basah ? '#b9d3e6' : j === J.jalan ? '#c79a6a' : j === J.pasir ? '#f0d6a0' : '#7fae4c', lari ? 7 : 3, lari ? 0.95 : 0.55); }
  /** Jam dengan pecahan menit, supaya cahaya bergeser mulus. */
  private jamHalus() { const w = this.desa.s.waktu; return Math.min(23.999, w.jam + w.menit / 60); }
  private async keluarPintu(q: any) { const p = this.pemain; if (!this.dunia.z.dalam) this.suara.efek('langkah_tanah'); else this.suara.efek('pintu'); p.bergerak = false; await this.keZona(q.ke, q.x, q.y); p.arah = this.dunia.z.dalam ? 'atas' : p.arah; }
  async masukGedung(id: string) { this.suara.efek('pintu'); const m = masuk(id); await this.keZona(id, m.x, m.y); this.pemain.arah = 'atas'; }
  private gambarJalan(H: Billboard, B: Billboard) {
    const a = this.aset, L = this.lalin, z = this.dunia.z; for (const k of L.kd) (k.k.startsWith('properti') ? this.bb.alam : H).tambah(a.kotak(k.k), k.x, k.z, { kosong: 4, cermin: k.k.startsWith('properti') && k.a < 0, y: k.v ? Math.abs(Math.sin(k.x * 2.4)) * 0.025 : 0 }); void B;
    if (z.rel) { if (L.kereta) for (let i = 0; i < L.PANJANG; i++) { const t = L.kereta, c = t.x - t.a * (4.5 + i * 9); H.tambah(a.kotak(i === 0 || i === L.PANJANG - 1 ? 'kendaraan/kereta_kepala' : 'kendaraan/kereta_gerbong'), c, z.rel + 0.62, { kosong: 4, cermin: (i === 0 ? t.a : i === L.PANJANG - 1 ? -t.a : 1) < 0 }); } const tutup = L.palang > 0.5; for (const y of [z.rel - 1.7, z.rel + 1.85]) this.bb.alam.tambah(a.kotak('properti/palang_' + (tutup ? 'tutup' : 'buka')), tutup ? 23.95 : 21.7, y, { kosong: 4 }); }
    this.pg.udara.sorotan(L.lampu(), Math.max(this.pg.gelap, this.cuaca.hujan * 0.6));
  }
  private gambarGerak(malam: boolean) {
    const { karakter: K, hewan: H, ikon: I, alam: A, bangunan: B } = this.bb, p = this.pemain, a = this.aset; [K, H, I, A, B].forEach((b) => b.mulai()); const [gp, ks] = p.gambar(), payung = !this.dunia.z.dalam && this.cuaca.hujan > 0.1, PY = ['merah', 'biru', 'kuning', 'hijau'], pasang = (x: number, y: number, k: number) => H.tambah(a.kotak('kendaraan/payung_' + PY[k % 4]), x + 0.1, y + 0.05, { y: 1.12, skala: 1.05, goyang: 0.02 }); K.tambah(a.kotak(gp), p.x, p.y, { kosong: ks }); if (payung && !p.alat) pasang(p.x, p.y, 0); const mk = this.misiKini()?.pada;
    for (const n of this.npc) { K.tambah(a.kotak(n.gambar(malam)), n.x, n.y, { kosong: 3 }); if (payung && n.id !== 'brondol') pasang(n.x, n.y, n.id.charCodeAt(0) + n.id.length); if (n.id === mk || (n.id === 'brondol' && mk === 'ujang')) I.tambah(a.kotak('ui/emosi/kaget'), n.x, n.y, { y: 1.95 + Math.sin(this.lalu / 260) * 0.08, skala: 0.8 }); }
    this.gambarJalan(H, B); for (const h of this.hewan) { if (payung && h.i < 0 && ['kucing', 'merpati', 'anak_ayam', 'ayam_betina', 'ayam_jago', 'anjing'].includes(h.k)) continue; H.tambah(a.kotak(h.gambar()), h.x, h.y, { kosong: 3 }); const q = h.i >= 0 ? this.desa.s.hewan[h.i] : null; if (q?.siap) I.tambah(a.kotak('ui/emosi/suka'), h.x, h.y, { y: 1.5, skala: 0.7 }); else if (q && !q.kenyang) I.tambah(a.kotak('ui/emosi/diam'), h.x, h.y, { y: 1.5, skala: 0.6 }); }
    for (const j of this.jatuh) I.tambah(a.kotak(this.ikonItem(j.k)), j.x, j.y, { skala: 0.75, y: Math.max(0, Math.sin(Math.min(1, j.t / 0.45) * Math.PI) * 0.8) });
    const alat = this.ALAT[this.G.slot].k, t = this.main ? this.incar() : null, d = p.depan(), kebun = this.G.zona === 'kebun' && !t && (this.dunia.petakBebas(Math.floor(d.x), Math.floor(d.y)) || this.desa.s.lahan[`${Math.floor(d.x)},${Math.floor(d.y)}`]); this.sorot.visible = false;
    if (this.hantu) { this.cekTaruh(); const h = this.hantu; this.sorot.visible = true; this.sorot.position.set(h.x + 0.5, 0.03, h.y + 0.5); (this.sorot.material as any).color.set(h.ok ? '#9cf07a' : '#ff6a5a'); if (h.k !== 'jalan') { const g = h.k.startsWith('pohon_') ? `pohon/${h.k.slice(6)}_${this.desa.musim}` : h.k.startsWith('pagar') ? 'properti/' + h.k : 'bangunan/' + h.k; (g.startsWith('bangunan') ? B : A).tambah(a.kotak(g), h.x + 0.5, h.y + (g.startsWith('bangunan') ? 1 : 0.8), { kosong: g.startsWith('bangunan') ? 6 : 3 }); } }
    else if (kebun && alat !== 'joran') { this.sorot.visible = true; this.sorot.position.set(Math.floor(d.x) + 0.5, 0.03, Math.floor(d.y) + 0.5); (this.sorot.material as any).color.set('#fff3bf'); }
    if (this.main) this.ui.ajakan(this.ui.sibuk ? null : this.hantu ? 'Taruh di sini' : t ? t.nama : kebun ? this.aksi.ajakanPetak(Math.floor(d.x), Math.floor(d.y), alat) : this.aksi.dekatAir() ? (alat === 'joran' ? 'Pancing' : 'Isi gembor') : null); [K, H, I, A, B].forEach((b) => b.selesai());
  }
}
