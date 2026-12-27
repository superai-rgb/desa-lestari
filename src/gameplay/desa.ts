// desa.ts - mesin aturan "Desa Lestari". Tanpa pustaka lain.
// Semua angka dan path gambar dibaca dari public/data/*.json. Tidak menyentuh tampilan sama sekali.

const ARAH = [[1, 0, -1], [2, 1, 0], [4, 0, 1], [8, -1, 0]]; // utara, timur, selatan, barat
export type Hasil = { ok: boolean; alasan?: string; [k: string]: any };
const ok = (x = {}): Hasil => ({ ok: true, ...x });
const gagal = (alasan: string): Hasil => ({ ok: false, alasan });

export class Desa {
  [k: string]: any;
  constructor(data: any) {
    Object.assign(this, data);
    this.barang = new Map(this.items.map((x) => [x.key, x]));
    this.sisaMs = 0;
    this.s = {
      mode: 0, waktu: { tahun: 0, musim: 0, hari: 0, jam: this.time.wake_hour, menit: 0, hariKe: 0 },
      lahan: {}, hewan: [], proyek: null, dipetik: [], ...structuredClone(this.engine.initial_state),
    };
  }

  // ---------- bantuan
  item(k) {
    const x = typeof k === 'number' ? this.items[k] : this.barang.get(k);
    if (!x) throw new Error(`Item tidak dikenal: ${k}`);
    return x;
  }
  jumlah(k) { return this.s.tas[k] || 0; }
  tambahBarang(k, n = 1) {
    k = this.item(k).key;
    const baru = this.jumlah(k) + n;
    if (baru < 0) return gagal('barang kurang');
    if (baru) this.s.tas[k] = baru; else delete this.s.tas[k];
    return ok({ item: k, jumlah: baru });
  }
  acak() { // mulberry32, supaya simpanan yang sama memberi hasil yang sama
    let t = (this.s.acak = (this.s.acak + 0x6d2b79f5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  undi(daftar) { // daftar [nilai, bobot]
    let r = this.acak() * daftar.reduce((a, d) => a + d[1], 0);
    for (const [v, b] of daftar) if ((r -= b) < 0) return v;
    return daftar.at(-1)[0];
  }
  get musim() { return this.time.seasons[this.s.waktu.musim]; }

  // ---------- mode dan waktu
  ubahMode(n) {
    const kini = this.engine.modes[this.s.mode], tuju = this.engine.modes[n];
    if (!tuju) return gagal('mode tidak dikenal');
    if (!kini.next.includes(n)) return gagal(`tidak bisa dari ${kini.name} ke ${tuju.name}`);
    this.s.mode = n;
    return ok({ handler: tuju.handler, aset: tuju.assets, musik: tuju.music || this.musik() });
  }
  perbarui(ms) {
    if (!this.engine.modes[this.s.mode].clock_runs) return ok({ menit: 0 });
    this.sisaMs += ms;
    const n = Math.floor(this.sisaMs / this.time.real_ms_per_game_minute);
    this.sisaMs -= n * this.time.real_ms_per_game_minute;
    return this.majuMenit(n);
  }
  majuMenit(menit) { // berhenti di batas begadang: pemain tertidur dan hari berganti
    const w = this.s.waktu, T = this.time;
    for (let n = 1; n <= menit; n++) {
      if (++w.menit < T.minutes_per_hour) continue;
      w.menit = 0; w.jam = (w.jam + 1) % T.hours_per_day;
      if (w.jam === T.sleep_deadline_hour) return ok({ menit: n, pingsan: true, ...this.tidur() });
    }
    return ok({ menit });
  }
  tidur() {
    const { jam } = this.s.waktu, T = this.time;
    const larut = jam < T.wake_hour ? jam + 24 : jam;             // 20:00 = 20, 01:00 = 25
    const lelah = this.s.lelah;
    this.s.lelah = Math.max(0, Math.min(100, lelah - (larut <= 22 ? 40 : larut < 24 ? 25 : 10)));
    this.s.stamina = Math.round(this.s.staminaMaks * (this.s.lelah >= 80 ? 0.5 : this.s.lelah >= 50 ? 0.75 : 1));
    return this.gantiHari();
  }
  gantiHari() {
    const w = this.s.waktu, T = this.time, kabar = [];
    const hujan = T.rain_waters_crops.includes(this.s.cuaca);
    for (const p of Object.values<any>(this.s.lahan)) {
      if (p.tanaman && (p.basah || hujan)) p.tanaman.umur = Math.min(p.tanaman.umur + 1, this.crops[p.tanaman.id].days_to_harvest);
      p.basah = false;
    }
    w.hariKe++; w.jam = T.wake_hour; w.menit = 0;
    if (++w.hari === T.days_per_season) {
      w.hari = 0;
      if (++w.musim === T.seasons.length) { w.musim = 0; w.tahun = Math.min(w.tahun + 1, T.max_year_index); }
      for (const p of Object.values<any>(this.s.lahan)) {
        const c = p.tanaman && this.crops[p.tanaman.id];
        if (c && !c.season.includes(this.musim)) { p.tanaman = null; kabar.push({ jenis: 'layu', tanaman: c.key }); }
      }
    }
    this.s.hewan.forEach((h) => {
      const a = this.animals[h.id];
      h.umur++;
      if (h.kenyang) {
        h.sayang = Math.min(100, h.sayang + 2);
        if (h.umur >= a.grow_days && a.product_item_id !== null) {
          h.hitung++;
          if (h.hitung >= a.product_every_days && !h.siap) { h.siap = true; h.hitung = 0; }
        }
      } else h.sayang = Math.max(0, h.sayang - 5);
      h.kenyang = false;
    });
    if (this.s.proyek && --this.s.proyek.sisa === 0) {
      const b = this.buildings[this.s.proyek.id];
      this.s.bangunan.push(b.key); this.s.proyek = null;
      if (b.effect.max_stamina) { this.s.staminaMaks = b.effect.max_stamina; }
      if (b.key === 'lumbung') this.tambahBarang('kunci');
      kabar.push({ jenis: 'bangunan', bangunan: b.key });
    }
    const P = this.program, kop = this.s.koperasi;
    this.s.kaliSawit = Math.max(P.sawit.kali_min, Math.min(P.sawit.kali_maks, this.s.kaliSawit + (this.acak() * 2 - 1) * P.sawit.langkah));
    if (w.hariKe % 7 === 0 && kop.pinjaman) kop.pinjaman = Math.ceil(kop.pinjaman * (1 + P.koperasi.bunga_pinjam_mingguan));
    if (w.hari === 0 && kop.anggota) {
      const shu = Math.round(kop.simpanan * P.koperasi.shu_dari_simpanan + kop.belanja * P.koperasi.shu_dari_belanja);
      kop.belanja = 0; this.s.uang += shu; kabar.push({ jenis: 'shu', jumlah: shu });
    }
    if (this.s.mbg.siap) { this.s.mbg.siap = null; this.tambahBarang('pupuk', 2); kabar.push({ jenis: 'basi' }); }
    this.s.dipetik = [];
    this.s.cuaca = this.undi(Object.entries(T.weather[this.musim]));
    const k = this.kalender();
    if (k.festival) kabar.push({ jenis: 'festival', festival: k.festival.key });
    return ok({ kabar, kalender: k });
  }
  kalender() {
    const w = this.s.waktu, T = this.time;
    const pasaran = T.pasaran[w.hariKe % T.pasaran.length];
    return {
      tahun: w.tahun + 1, musim: T.season_names[w.musim], ikonMusim: T.season_icons[w.musim], tanggal: w.hari + 1,
      hari: T.weekdays[w.hariKe % T.days_per_week], pasaran, hariPasar: pasaran === T.market_pasaran,
      jam: `${String(w.jam).padStart(2, '0')}.${String(w.menit).padStart(2, '0')}`,
      cuaca: this.s.cuaca, ikonCuaca: T.weather_icons[this.s.cuaca],
      festival: T.festivals.find((f) => f.season === this.musim && f.day === w.hari + 1) || null,
    };
  }
  musik() {
    const k = this.kalender(), j = this.s.waktu.jam, T = this.time;
    if (k.festival && j >= k.festival.start_hour) return k.festival.music;
    const m = T.music.find((x) => (x.from_hour < x.to_hour ? j >= x.from_hour && j < x.to_hour : j >= x.from_hour || j < x.to_hour));
    return k.hariPasar && m === T.music[0] ? T.market_music : m.file;
  }

  // ---------- tubuh
  tambahStamina(stamina, lelah = 0) {
    const n = this.s.stamina + stamina;
    this.s.stamina = Math.max(0, Math.min(this.s.staminaMaks, n));
    this.s.lelah = Math.max(0, Math.min(100, this.s.lelah + lelah + (n < 0 ? -n : 0))); // tenaga habis berubah jadi lelah
    return ok({ stamina: this.s.stamina, lelah: this.s.lelah });
  }
  makan(k) {
    const x = this.item(k);
    if (x.use?.type !== 'stamina_fatigue') return gagal('tidak bisa dimakan');
    if (!this.tambahBarang(x.key, -1).ok) return gagal('barang tidak ada');
    return this.tambahStamina(x.use.stamina, x.use.fatigue);
  }

  // ---------- kebun
  alatKini(jenis) { return this.items.find((x) => x.use?.tool === jenis && x.use.level === this.s.alat[jenis]); }
  kerja(jenis) {
    const a = this.alatKini(jenis);
    if (!a) return null;
    if (this.s.lelah >= 100) return null;
    this.tambahStamina(a.use.stamina);
    return a;
  }
  petakAlat(jenis, x, y) { // tingkat 1: 1 petak, tingkat 2: 3 sejajar, tingkat 3: 3x3
    const a = this.alatKini(jenis).use.area, d = [-1, 0, 1];
    if (a === 1) return [[x, y]];
    return a === 3 ? d.map((i) => [x + i, y]) : d.flatMap((j) => d.map((i) => [x + i, y + j]));
  }
  pakaiAlat(jenis, x, y, lahan = 'ladang') {
    if (!['cangkul', 'garu', 'arit', 'gembor'].includes(jenis)) return gagal('alat ini dipakai lewat cari() atau pancing()');
    if (!['ladang', 'sawah'].includes(lahan)) return gagal('jenis lahan salah');
    if (jenis === 'gembor' && this.s.isiGembor < 1) return gagal('gembor kosong');
    const a = this.kerja(jenis);
    if (!a) return gagal('terlalu lelah');
    let kena = 0;
    for (const [i, j] of this.petakAlat(jenis, x, y)) {
      if (this.bolehPetak && !this.bolehPetak(i, j)) continue;
      const xy = `${i},${j}`, p = this.s.lahan[xy];
      if (jenis === 'cangkul' && !p) { this.s.lahan[xy] = { jenis: lahan, basah: false, tanaman: null }; kena++; }
      if (jenis === 'garu' && p && !p.tanaman) { delete this.s.lahan[xy]; kena++; }
      if (jenis === 'arit') { if (p?.tanaman) { p.tanaman = null; kena++; } else if (!p) { this.tambahBarang('rumput_pakan'); kena++; } }
      if (jenis === 'gembor' && p && !p.basah && this.s.isiGembor > 0) { p.basah = true; this.s.isiGembor--; kena++; }
    }
    return ok({ kena, suara: this.engine.tool_sounds[jenis] });
  }
  isiGembor() { this.s.isiGembor = this.alatKini('gembor').use.capacity; return ok({ isi: this.s.isiGembor }); }
  tanam(k, x, y) {
    const b = this.item(k), p = this.s.lahan[`${x},${y}`];
    if (b.type !== 'benih') return gagal('bukan benih');
    const c = this.crops[b.crop_id];
    if (!p) return gagal('tanah belum dicangkul');
    if (p.tanaman) return gagal('petak sudah terisi');
    if (p.jenis !== c.land) return gagal(`harus ditanam di ${c.land}`);
    if (!c.season.includes(this.musim)) return gagal('bukan musimnya');
    if (!this.tambahBarang(k, -1).ok) return gagal('benih habis');
    p.tanaman = { id: c.id, umur: 0, dipupuk: false };
    return ok({ tanaman: c.key });
  }
  pupuk(x, y) {
    const t = this.s.lahan[`${x},${y}`]?.tanaman;
    if (!t) return gagal('tidak ada tanaman');
    if (t.dipupuk) return gagal('sudah dipupuk');
    if (!this.tambahBarang('pupuk', -1).ok) return gagal('pupuk habis');
    t.dipupuk = true;
    t.umur = Math.min(t.umur + this.item('pupuk').use.days, this.crops[t.id].days_to_harvest);
    return ok();
  }
  tahapTanaman(p) {
    let sisa = p.tanaman.umur, t = 0;
    for (const d of this.crops[p.tanaman.id].days_per_stage) { if (sisa < d) break; sisa -= d; t++; }
    return t;
  }
  panen(x, y) {
    const p = this.s.lahan[`${x},${y}`], c = p?.tanaman && this.crops[p.tanaman.id];
    if (!c) return gagal('tidak ada tanaman');
    if (p.tanaman.umur < c.days_to_harvest) return gagal('belum siap panen');
    if (c.needs_tool && !this.jumlah(c.needs_tool)) return gagal(`butuh ${c.needs_tool}`);
    (c.extra || []).forEach(([b, n]) => this.tambahBarang(b, n));
    this.tambahBarang(c.harvest_item_id, c.yield_per_harvest);
    if (c.regrows) p.tanaman.umur = c.days_to_harvest - c.regrow_days; else p.tanaman = null;
    return ok({ item: this.item(c.harvest_item_id).key, jumlah: c.yield_per_harvest, suara: c.sounds.harvest });
  }
  gambarPetak(x, y) { // gambar pertama paling bawah; tanaman setinggi 48 px, alasnya sejajar dasar petak
    const p = this.s.lahan[`${x},${y}`], v = (((x * 7 + y * 13) % 3) + 3) % 3;
    const lapis = [this.time.season_grass[this.s.waktu.musim][v]];
    if (!p) return lapis;
    const m = ARAH.reduce((a, [bit, dx, dy]) => a + (this.s.lahan[`${x + dx},${y + dy}`]?.jenis === p.jenis ? bit : 0), 0);
    const u = this.engine.land_tiles[p.jenis === 'ladang' && p.basah ? 'ladang_basah' : p.jenis];
    lapis.push(`web/images/${u}/${String(m).padStart(2, '0')}.png`);
    if (p.tanaman) lapis.push(this.crops[p.tanaman.id].stage_images[this.tahapTanaman(p)]);
    return lapis;
  }

  // ---------- dagang, dapur, bangunan
  hargaBeli(k, gerai = false) {
    const x = this.item(k), P = this.program.koperasi;
    const dasar = x.buy_price || (gerai && P.gerai.includes(x.key) ? x.sell_price * P.gerai_kali : 0);
    return Math.ceil(dasar * (this.s.koperasi.anggota ? 1 - P.diskon : 1));
  }
  beli(k, n = 1, gerai = false) {
    const x = this.item(k), harga = this.hargaBeli(k, gerai) * n;
    if (!harga || !(n > 0)) return gagal('tidak dijual');
    if (this.s.uang < harga) return gagal('uang kurang');
    if (x.stack === 1 && this.jumlah(x.key)) return gagal('sudah punya');
    this.s.uang -= harga; this.tambahBarang(x.key, n);
    if (this.s.koperasi.anggota) this.s.koperasi.belanja += harga;
    return ok({ harga });
  }
  hargaJual(k) {
    const f = (this.kalender().hariPasar ? this.time.market_sell_multiplier : 1) * (['sawit', 'brondolan'].includes(this.item(k).key) ? this.s.kaliSawit : 1);
    return Math.round(this.item(k).sell_price * f);
  }
  jual(k, n = 1) {
    const x = this.item(k), harga = this.hargaJual(k) * n;
    if (!x.sell_price || !(n > 0)) return gagal('tidak laku dijual');
    if (!this.tambahBarang(x.key, -n).ok) return gagal('barang kurang');
    this.s.uang += harga;
    return ok({ harga });
  }
  masak(k, tambahan = []) {
    const r = this.recipes.find((x) => x.key === k || x.id === k);
    if (!r) return gagal('resep tidak dikenal');
    if (r.needs_kitchen && !this.s.bangunan.includes('tungku')) return gagal('belum punya dapur');
    const alat = r.utensils.find((u) => !this.jumlah(u));
    if (alat) return gagal(`butuh ${this.item(alat).name.toLowerCase()}`);
    const plus = [...new Set(tambahan)].map((t) => r.optional_ingredients.find((o) => o.key === t));
    if (plus.includes(undefined)) return gagal('bahan tambahan tidak cocok');
    const butuh = [...r.ingredients.map((i) => [i.key, i.count]), ...plus.map((o) => [o.key, 1])];
    const kurang = butuh.find(([b, n]) => this.jumlah(b) < n);
    if (kurang) return gagal(`${this.item(kurang[0]).name} kurang`);
    butuh.forEach(([b, n]) => this.tambahBarang(b, -n));
    this.tambahBarang(r.result_item_id, r.result_count);
    r.byproducts.forEach((b) => this.tambahBarang(b.key, b.count));
    const bonus = plus.reduce((a, o) => a + o.bonus, 0);
    if (bonus) this.tambahStamina(bonus); // bonus terasa saat mencicipi
    return ok({ hasil: r.key, bonus, suara: r.sound, waktu: this.majuMenit(this.engine.action_minutes.masak) });
  }
  bangun(k) {
    const b = this.buildings.find((x) => x.key === k), s = this.s;
    if (!b) return gagal('bangunan tidak dikenal');
    if (s.bangunan.includes(k)) return gagal('sudah dibangun');
    if (s.proyek) return gagal('tukang masih bekerja');
    if (b.requires && !s.bangunan.includes(b.requires)) return gagal(`butuh ${b.requires}`);
    if (s.uang < b.price) return gagal('uang kurang');
    const bahan = [['kayu', b.lumber], ['bambu', b.bamboo], ['batu', b.stone]];
    const kurang = bahan.find(([i, n]) => this.jumlah(i) < n);
    if (kurang) return gagal(`${kurang[0]} kurang`);
    s.uang -= b.price; bahan.forEach(([i, n]) => n && this.tambahBarang(i, -n));
    s.proyek = { id: b.id, sisa: b.days };
    return ok({ selesai: b.days });
  }
  tingkatkanAlat(jenis) {
    const u = this.alatKini(jenis)?.upgrade;
    if (!u) return gagal('sudah tingkat tertinggi');
    if (this.s.uang < u.price) return gagal('uang kurang');
    if (u.materials.some(([b, n]) => this.jumlah(b) < n)) return gagal('bijih kurang');
    this.s.uang -= u.price; u.materials.forEach(([b, n]) => this.tambahBarang(b, -n));
    this.s.alat[jenis]++;
    return ok({ alat: u.to });
  }

  // ---------- ternak dan alam
  beliHewan(k, nama) {
    const a = this.animals.find((x) => x.key === k), b = a && this.buildings.find((x) => x.key === a.building);
    if (!a) return gagal('hewan tidak dikenal');
    if (!this.s.bangunan.includes(b.key)) return gagal(`butuh ${b.name.toLowerCase()}`);
    if (this.s.hewan.filter((h) => this.animals[h.id].building === b.key).length >= b.effect.capacity) return gagal('kandang penuh');
    if (this.s.uang < a.price) return gagal('uang kurang');
    this.s.uang -= a.price;
    this.s.hewan.push({ id: a.id, nama: nama || a.name, umur: 0, sayang: 0, kenyang: false, hitung: 0, siap: false });
    return ok({ indeks: this.s.hewan.length - 1 });
  }
  beriPakan(i) {
    const h = this.s.hewan[i];
    if (!h) return gagal('hewan tidak ada');
    if (h.kenyang) return gagal('sudah kenyang');
    if (!this.tambahBarang(this.animals[h.id].feed_item_id, -1).ok) return gagal('pakan habis');
    h.kenyang = true;
    return ok({ suara: this.animals[h.id].sound });
  }
  ambilHasil(i) {
    const h = this.s.hewan[i];
    if (!h?.siap) return gagal('belum ada hasil');
    const n = h.sayang >= 60 ? 2 : 1; // ternak yang disayang memberi dua
    h.siap = false; this.tambahBarang(this.animals[h.id].product_item_id, n);
    return ok({ item: this.item(this.animals[h.id].product_item_id).key, jumlah: n });
  }
  petik(pohon) {
    const x = this.items.find((i) => i.source?.kind === 'pohon' && i.source.tree === pohon);
    if (!x) return gagal('pohon ini tidak berbuah');
    if (!x.source.season.includes(this.musim)) return gagal('belum musim berbuah');
    if (this.s.dipetik.includes(pohon)) return gagal('sudah dipetik hari ini');
    this.s.dipetik.push(pohon); this.tambahBarang(x.key, 2);
    return ok({ item: x.key, jumlah: 2 });
  }
  undiTempat(jenis, tempat) {
    const d = this.items.filter((x) => x.source?.kind === jenis && [x.source.place].flat().includes(tempat) && x.source.season.includes(this.musim));
    return d.length ? this.undi(d.map((x) => [x, x.source.weight])) : null;
  }
  cari(tempat) {
    if (!['hutan', 'tambang'].includes(tempat)) return gagal('tempat tidak dikenal');
    const alat = this.kerja(this.engine.place_tools[tempat]);
    if (!alat) return gagal('terlalu lelah');
    const x = this.undiTempat('cari', tempat), n = ['kayu', 'bambu', 'batu'].includes(x.key) ? 2 + alat.use.level : 1;
    this.tambahBarang(x.key, n);
    return ok({ item: x.key, jumlah: n, waktu: this.majuMenit(this.engine.action_minutes.cari) });
  }
  pancing(tempat, dapat: boolean | null = null) {
    if (!['sungai', 'kolam', 'laut'].includes(tempat)) return gagal('tempat tidak dikenal');
    if (tempat === 'laut' && !this.s.bangunan.includes('perahu')) return gagal('butuh perahu');
    const alat = this.kerja('joran');
    if (!alat) return gagal('terlalu lelah');
    if (dapat === null ? this.acak() > 0.5 + 0.12 * alat.use.level : !dapat) return ok({ item: null, jumlah: 0, waktu: this.majuMenit(this.engine.action_minutes.pancing) });
    const x = this.undiTempat('pancing', tempat);
    this.tambahBarang(x.key, 1);
    return ok({ item: x.key, jumlah: 1, waktu: this.majuMenit(this.engine.action_minutes.pancing) });
  }

  // ---------- koperasi, sawit, dan makan bergizi gratis
  daftarKoperasi() {
    const k = this.s.koperasi, p = this.program.koperasi.simpanan_pokok;
    if (k.anggota) return gagal('sudah jadi anggota');
    if (this.s.uang < p) return gagal('uang kurang');
    this.s.uang -= p; k.anggota = true; k.simpanan = p; this.tambahBarang('kartu_koperasi');
    return ok();
  }
  simpanUang(n) {
    const k = this.s.koperasi;
    if (!k.anggota) return gagal('belum jadi anggota');
    if (n > this.s.uang) return gagal('uang kurang');
    if (k.simpanan + n < this.program.koperasi.simpanan_pokok) return gagal('simpanan pokok tidak bisa ditarik');
    this.s.uang -= n; k.simpanan += n;
    return ok({ simpanan: k.simpanan });
  }
  pinjam(n) {
    const k = this.s.koperasi;
    if (!k.anggota) return gagal('belum jadi anggota');
    if (!(n > 0) || k.pinjaman + n > this.program.koperasi.batas_pinjam) return gagal('melewati batas pinjaman');
    k.pinjaman += n; this.s.uang += n;
    return ok({ pinjaman: k.pinjaman });
  }
  bayarPinjaman(n) {
    const k = this.s.koperasi, bayar = Math.min(n, k.pinjaman);
    if (!(bayar > 0)) return gagal('tidak ada pinjaman');
    if (this.s.uang < bayar) return gagal('uang kurang');
    this.s.uang -= bayar; k.pinjaman -= bayar;
    return ok({ pinjaman: k.pinjaman });
  }
  panenPlasma(id) {
    const P = this.program.sawit;
    if (!this.s.koperasi.anggota) return gagal('khusus anggota koperasi');
    if (!this.jumlah('egrek')) return gagal('butuh egrek');
    if ((this.s.plasma[id] || 0) > this.s.waktu.hariKe) return gagal('belum matang lagi');
    if (this.s.lelah >= 100) return gagal('terlalu lelah');
    this.tambahStamina(P.plasma_stamina);
    this.s.plasma[id] = this.s.waktu.hariKe + P.plasma_hari;
    this.tambahBarang('sawit');
    return ok({ item: 'sawit', jumlah: 1, brondolan: P.plasma_brondolan });
  }
  masakMBG(menu) {
    const P = this.program.mbg, w = this.s.waktu;
    if (this.s.mbg.siap) return gagal('masih ada menu yang belum diantar');
    if (this.s.mbg.hariAntar === w.hariKe) return gagal('hari ini sudah mengantar');
    const isi = Object.fromEntries(menu.map((k) => [this.item(k).nutrition, this.item(k).key]));
    const kosong = P.kelompok.find((g) => !isi[g]);
    if (kosong) return gagal(`menu belum ada ${P.nama[kosong].toLowerCase()}`);
    const bahan = Object.values(isi).filter(Boolean);
    const kurang = bahan.find((b) => this.jumlah(b) < P.jumlah_per_kelompok);
    if (kurang) return gagal(`${this.item(kurang).name} kurang`);
    bahan.forEach((b) => this.tambahBarang(b, -P.jumlah_per_kelompok));
    const waktu = this.majuMenit(P.menit_masak);
    if (waktu.pingsan) return ok({ basi: true, waktu });
    this.s.mbg.siap = { isi, menit: w.jam * 60 + w.menit };
    return ok({ isi, waktu });
  }
  bolehAntar() {
    const P = this.program.mbg, w = this.s.waktu, m = this.s.mbg;
    if (!m.siap) return gagal('belum ada menu, masak dulu di Dapur MBG');
    if (!P.hari_sekolah.includes(w.hariKe % 7)) return gagal('sekolah libur');
    if (w.jam < P.antar_dari || w.jam >= P.antar_sampai) return gagal(`sekolah menerima pukul ${P.antar_dari}.00 sampai ${P.antar_sampai}.00`);
    return ok();
  }
  antarMBG(tepat = 1) {
    const P = this.program.mbg, w = this.s.waktu, m = this.s.mbg, boleh = this.bolehAntar();
    if (!boleh.ok) return boleh;
    const menu = Object.values(m.siap.isi).sort(), umur = w.jam * 60 + w.menit - m.siap.menit;
    if (umur > P.segar_menit) { m.siap = null; m.hariAntar = w.hariKe; this.tambahBarang('pupuk', 2); return ok({ ditolak: true, bintang: 0, bayar: 0 }); }
    const alasan = { gizi: 2, tepat: Math.round(Math.max(0, Math.min(1, tepat)) * 2), variasi: menu.some((k) => !m.menuLalu.includes(k)) ? 1 : 0 };
    let bintang = Math.min(5, alasan.gizi + alasan.tepat + alasan.variasi);
    if (m.siap.isi.susu) bintang = Math.min(5, bintang + 1);
    const bayar = Math.round(P.porsi * P.bayar_per_porsi * (0.5 + bintang * 0.13) / 100) * 100;
    this.s.uang += bayar; m.siap = null; m.hariAntar = w.hariKe; m.menuLalu = menu; m.bintang += bintang; m.antar++;
    return ok({ bintang, bayar, alasan });
  }
  beriHadiah(tokoh, k, disukai = false) {
    const P = this.program.hadiah, s = this.s;
    if (s.hadiahHari[tokoh] === s.waktu.hariKe) return gagal('hari ini sudah memberi hadiah');
    if (!this.tambahBarang(k, -1).ok) return gagal('barang tidak ada');
    s.hadiahHari[tokoh] = s.waktu.hariKe;
    s.teman[tokoh] = Math.min(P.batas, (s.teman[tokoh] || 0) + (disukai ? P.suka : P.biasa));
    return ok({ nilai: s.teman[tokoh] });
  }
  bersihkan(kunci, jenis) {
    const [alat, hasil, n] = { batu: ['palu', 'batu', 3], tunggul: ['kapak', 'kayu', 4], semak: ['arit', 'rumput_pakan', 2] }[jenis];
    if (this.s.rintangan[kunci]) return gagal('sudah bersih');
    if (!this.kerja(alat)) return gagal('terlalu lelah');
    this.s.rintangan[kunci] = 1; this.tambahBarang(hasil, n);
    return ok({ item: hasil, jumlah: n, alat, suara: this.engine.tool_sounds[alat] });
  }

  // ---------- simpanan
  simpan() { return JSON.stringify({ versi: this.engine.version, s: this.s }); }
  buka(teks) {
    const d = JSON.parse(teks);
    if (d.versi !== this.engine.version) return gagal('versi simpanan berbeda');
    this.s = d.s; this.sisaMs = 0;
    return ok();
  }
}
