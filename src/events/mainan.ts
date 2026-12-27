import type { Game } from '../core/game';
import { el, rp, pilih, batas } from '../core/util';
import { KABAR } from '../dialogue/warga';

type Arena = { isi: HTMLElement; tiap: (f: (dt: number, t: number) => void) => void; tombol: (f: (n: string) => void) => void; selesai: (skor: number, teks?: string) => void; tahan: () => boolean; arah: () => number; sisa: (d: number) => void };
export type HasilMain = { skor: number; batal?: boolean };

/** Bingkai semua minigame: petunjuk, hitung waktu, permainan, lalu hasil. */
function arena(g: Game, o: { judul: string; petunjuk: string[]; detik: number; ikon: string; catatan?: string }, main: (a: Arena) => void): Promise<HasilMain> {
  return new Promise((ya) => {
    const ui = g.ui; let raf = 0, jalan = false, akhir = false, siapTutup = false, nilaiAkhir: HasilMain = { skor: 0, batal: true }, tiap: ((dt: number, t: number) => void) | null = null, tb: ((n: string) => void) | null = null, tekan = false, t = 0, lalu = 0;
    const bilah = el('b'), waktu = el('div', { class: 'waktu-main' }, bilah), isi = el('div', { class: 'isi-main' });
    const kotak = el('section', { class: 'jendela main', role: 'dialog', 'aria-label': o.judul }, el('header', {}, g.aset.ikon(o.ikon, 36), el('h2', {}, o.judul), el('button', { class: 'tutup', 'aria-label': 'Tutup', onclick: () => tutup(nilaiAkhir) }, '×')), waktu, isi);
    const lepas = ui.buka(kotak, (n) => { if (n === 'batal') { tutup(nilaiAkhir); return true; } if (jalan) { tb?.(n); return true; } return akhir && !siapTutup; });
    const tutup = (h: HasilMain) => { cancelAnimationFrame(raf); removeEventListener('pointerup', up); lepas(); ya(h); };
    const up = () => (tekan = false); addEventListener('pointerup', up); isi.addEventListener('pointerdown', () => (tekan = true));
    const putar = (now: number) => { const dt = Math.min(0.05, (now - lalu) / 1000); lalu = now; if (!akhir) { t += dt; g.input.perbarui(); bilah.style.width = `${batas(100 - (t / o.detik) * 100, 0, 100)}%`; tiap?.(dt, t); raf = requestAnimationFrame(putar); } };
    const a: Arena = {
      isi, tiap: (f) => (tiap = f), tombol: (f) => (tb = f), tahan: () => tekan || g.input.tahan.has('aksi'), arah: () => g.input.x, sisa: (d) => (t += d),
      selesai: (skor, teks) => { if (akhir) return; akhir = true; jalan = false; skor = Math.round(batas(skor, 0, 100)); nilaiAkhir = { skor }; const b = skor >= 85 ? 3 : skor >= 55 ? 2 : skor >= 25 ? 1 : 0; g.suara.efek(b ? 'naik_level' : 'gagal');
        const ok = el('button', { class: 'utama', disabled: true, onclick: () => tutup({ skor }) }, 'Selesai') as HTMLButtonElement; setTimeout(() => { siapTutup = true; ok.disabled = false; ok.focus({ preventScroll: true }); }, 900); // jeda supaya tombol yang masih ditekan tidak menutup hasil
        isi.replaceChildren(el('div', { class: 'hasil' }, el('div', { class: 'bintang' }, ...[1, 2, 3].map((i) => el('span', { class: i <= b ? 'ya' : '' }, '★'))), el('p', { class: 'skor' }, `${skor}`), teks ? el('p', {}, teks) : null, ok)); ui.fokus(); },
    };
    isi.append(el('div', { class: 'petunjuk' }, ...o.petunjuk.map((p) => el('p', {}, p)), o.catatan ? el('p', { class: 'kecil' }, o.catatan) : null, el('button', { class: 'utama', onclick: () => { isi.replaceChildren(); jalan = true; lalu = performance.now(); main(a); raf = requestAnimationFrame(putar); g.suara.efek('pilih'); } }, 'Mulai')));
    ui.fokus();
  });
}
const kanvas = (w: number, h: number) => { const c = el('canvas', { width: w * 2, height: h * 2 }) as HTMLCanvasElement; c.style.maxWidth = w + 'px'; const x = c.getContext('2d')!; x.scale(2, 2); return { c, x }; };

/** 1. Rakit Ompreng: isi kotak kosong sesuai kelompok gizi. */
export function ompreng(g: Game, isi: Record<string, string>) {
  const K = ['karbo', 'lauk', 'sayur', 'buah'], anak = ['dul', 'tiara', 'togi', 'wayan'], target = 14;
  const kata: Record<string, string[]> = { dul: ['Porsi jumbo, boleh?', 'Lauknya mana, lauknya!'], tiara: ['Sayurnya yang kecil ya...', 'Itu hijau. Aku curiga.'], togi: ['Sesuai menu, tolong.', 'Antrean tertib, silakan.'], wayan: ['Buah! Buah! Buah!', 'Yang manis ya, Kak.'] };
  return arena(g, { judul: 'Rakit Ompreng', ikon: 'makanan/ompreng_mbg', detik: 32, petunjuk: ['Setiap anak membawa ompreng yang belum lengkap.', 'Lengkapi kotak yang berkedip dengan kelompok gizi yang benar. Salah ambil, waktu berkurang.', 'Tombol: 1 sampai 4, atau sentuh.'] }, (a) => {
    let n = 0, id = '', kosong = new Set<string>(); const potret = el('div', { class: 'anak' }), nampan = el('div', { class: 'nampan' }), hit = el('p', { class: 'hitung' }), kt = el('p', { class: 'ucap' });
    const baru = () => { id = pilih(anak.filter((x) => x !== id)); kosong = new Set(); const j = n > 7 ? 3 : n > 3 ? 2 : 1 + Math.round(Math.random()); while (kosong.size < j) kosong.add(pilih(K)); potret.replaceChildren(g.aset.ikon(`potret/${id}/0_netral`, 104)); kt.textContent = pilih(kata[id]); lukis(); };
    const lukis = () => { nampan.replaceChildren(...K.map((k) => el('div', { class: 'petak ' + (kosong.has(k) ? 'kosong' : '') }, kosong.has(k) ? '?' : g.aset.ikon(g.ikonItem(isi[k]), 44)))); hit.textContent = `${n} dari ${target} anak`; };
    const beri = (k: string) => { if (kosong.delete(k)) { g.suara.efek('pilih', 1 + n * 0.03); if (!kosong.size) { n++; g.suara.efek('dapat_barang'); if (n >= target) return a.selesai(100, 'Semua ompreng lengkap. Dul minta tambah.'); baru(); } else lukis(); } else { a.sisa(1.4); g.suara.efek('batal'); potret.replaceChildren(g.aset.ikon(`potret/${id}/3_sedih`, 104)); kt.textContent = 'Itu sudah ada, Kak...'; } };
    a.isi.append(el('div', { class: 'baris-anak' }, potret, el('div', {}, kt, nampan)), hit, el('div', { class: 'pilihan4' }, ...K.map((k, i) => el('button', { onclick: () => beri(k) }, g.aset.ikon(g.ikonItem(isi[k]), 40), el('span', {}, `${i + 1}. ${g.desa.program.mbg.nama[k]}`)))));
    a.tombol((x) => { const i = { slot1: 0, slot2: 1, slot3: 2, slot4: 3, atas: 0, kiri: 1, bawah: 2, kanan: 3 }[x]; if (i !== undefined) beri(K[i]); }); baru(); a.tiap((_, t) => { if (t > 32) a.selesai((n / target) * 100, `${n} ompreng lengkap.`); });
  });
}

/** 2. Bursa Kampung: baca nada pidato Pak Lurah sebelum grafiknya bergerak. */
const PIDATO: [string, number][] = [
  ['Warga sekalian, jangan panik!', -13], ['Ekonomi desa kita aman. Saya sudah tanya istri saya.', -7], ['Maaf, kertasnya tertukar dengan daftar belanja.', -10], ['Soal utang desa, nanti kita bahas sambil makan.', -11], ['Cabai itu murah, asal tidak dibeli.', -8], ['Mikrofonnya nyala ya? Dari tadi?', -9], ['Grafik turun itu artinya lebih dekat ke rakyat.', -12], ['Saya belum baca laporannya, tapi sampulnya bagus.', -8], ['Kalau harga naik, ya kita lebih rajin bersyukur.', -6], ['Angka pastinya rahasia. Saya juga belum tahu.', -11],
  ['Anggaran desa ditempel di papan. Silakan dicek.', 10], ['Data panen naik dan sudah diperiksa koperasi.', 12], ['Jalan ke pasar selesai pekan ini. Fotonya asli.', 9], ['Rapat warga dibuka. Semua boleh bertanya.', 8], ['Saya keliru kemarin. Ini angka yang benar.', 11], ['Utang ke pemasok sudah lunas, ini kuitansinya.', 13], ['Dapur sekolah beli bahan dari petani sini.', 10],
];
export function bursa(g: Game) {
  return arena(g, { judul: 'Pidato dan Bursa Kampung', ikon: 'barang/toa', detik: 48, catatan: 'Pak Lurah, saham, dan angkanya fiktif. Uangnya uang mainan, bukan saran investasi.', petunjuk: ['Setiap kalimat Pak Lurah menggerakkan IHSK, Indeks Harga Saham Kampung.', 'Kalimat ngawur: grafik longsor. Kalimat jelas dan terbuka: grafik naik. Kamu punya sedetik untuk bereaksi.', 'Spasi: beli atau jual semua. Tombol kiri: bisiki Pak Lurah supaya kalimat berikutnya jelas.'] }, (a) => {
    const { c, x } = kanvas(520, 190), balon = el('p', { class: 'balon' }, 'Ehm. Tes. Tes.'), muka = el('div'), info = el('p', { class: 'hitung' }), W = 520, H = 190; muka.append(g.aset.ikon('potret/lurah/0_netral', 84));
    let h = 1000, kas = 100000, lot = 0, v = 0, sisaEfek = 0, berikut = 1.2, bisik = false, siap = 0, efekTunda = 0, tunda = 0; const jejak: number[] = Array(60).fill(1000), pakai: string[] = [];
    const nilai = () => kas + lot * h, jb = el('button', { class: 'utama' }, 'Beli semua'), bb = el('button', {}, 'Bisiki');
    const dagang = () => { if (lot) { kas += lot * h; lot = 0; } else { lot = kas / h; kas = 0; } g.suara.efek('koin'); jb.textContent = lot ? 'Jual semua' : 'Beli semua'; jb.classList.toggle('jual', !!lot); };
    const bisiki = () => { if (siap > 0) return; bisik = true; siap = 11; g.suara.efek('pilih'); };
    jb.onclick = dagang; bb.onclick = bisiki; a.tombol((n) => { if (n === 'aksi') dagang(); if (n === 'kiri' || n === 'alatMundur') bisiki(); });
    a.isi.append(el('div', { class: 'baris-anak' }, muka, balon), c, info, el('div', { class: 'aksi-main' }, bb, jb));
    a.tiap((dt, t) => {
      siap -= dt; bb.toggleAttribute('disabled', siap > 0); bb.textContent = siap > 0 ? `Bisiki (${Math.ceil(siap)})` : bisik ? 'Siap...' : 'Bisiki';
      if ((berikut -= dt) < 0) { berikut = Math.max(2.5, 3.7 - t * 0.02); const kand = PIDATO.filter((p) => !pakai.includes(p[0]) && (bisik ? p[1] > 0 : true)), p = kand.length ? (bisik ? pilih(kand) : pilih(kand.filter((q) => (Math.random() < 0.6 ? q[1] < 0 : q[1] > 0)).concat(kand.slice(0, 1)))) : pilih(PIDATO); bisik = false; pakai.push(p[0]); if (pakai.length > 9) pakai.shift(); balon.textContent = p[0]; efekTunda = p[1]; tunda = 1.05; muka.replaceChildren(g.aset.ikon(`potret/lurah/${p[1] > 0 ? '1_senang' : pilih(['4_kaget', '5_malu', '0_netral'])}`, 84)); g.suara.efek('geser'); }
      if (tunda > 0 && (tunda -= dt) <= 0) { v = efekTunda / 100 / 1.6; sisaEfek = 1.6; g.suara.efek(efekTunda > 0 ? 'pilih' : 'gagal'); }
      if (sisaEfek > 0) { sisaEfek -= dt; h *= 1 + v * dt; } h = Math.max(150, h * (1 + (Math.random() - 0.5) * 0.006)); jejak.push(h); if (jejak.length > 260) jejak.shift();
      const mn = Math.min(...jejak) * 0.96, mx = Math.max(...jejak) * 1.04, Y = (q: number) => H - 14 - ((q - mn) / (mx - mn)) * (H - 34), naik = jejak.at(-1)! >= jejak[Math.max(0, jejak.length - 40)];
      x.fillStyle = '#1d2a26'; x.fillRect(0, 0, W, H); x.strokeStyle = '#31443d'; x.lineWidth = 1; for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(0, (H / 5) * i); x.lineTo(W, (H / 5) * i); x.stroke(); }
      const warna = naik ? '#8fdc6a' : '#ff7a66'; x.beginPath(); jejak.forEach((q, i) => x.lineTo((i / 259) * (W - 70), Y(q))); x.strokeStyle = warna; x.lineWidth = 3; x.stroke(); x.lineTo(((jejak.length - 1) / 259) * (W - 70), H); x.lineTo(0, H); x.globalAlpha = 0.18; x.fillStyle = warna; x.fill(); x.globalAlpha = 1;
      x.fillStyle = '#fbf0d2'; x.font = '700 15px "Baloo 2",sans-serif'; x.fillText('IHSK ' + h.toFixed(0), W - 92, batas(Y(h), 18, H - 8)); info.textContent = `Uang mainan ${rp(nilai())} · ${lot ? 'sedang pegang saham' : 'sedang pegang uang tunai'}`;
      if (t > 48) { const u = (nilai() / 100000 - 1) * 100; a.selesai(45 + u * 1.6, `Uang mainanmu ${u >= 0 ? 'untung' : 'rugi'} ${Math.abs(u).toFixed(1)} persen. Pak Lurah turun podium dan bertanya, "Bagus, kan?"`); }
    });
  });
}

/** 3. Operasi Pasar Cabai: tahan harga di zona wajar. */
export function pasar(g: Game) {
  const kabar: [string, number][] = [['Hujan tiga hari, petik cabai tertunda!', 34], ['Hajatan di tiga RT sekaligus!', 28], ['Grup keluarga: "CABAI MAU HABIS!!!"', 42], ['Truk dari bukit tiba di pasar.', -26], ['Panen kebun sekolah masuk lapak.', -20], ['Om Broto bikin konten sambal 100 cabai.', 30], ['Pembeli pindah ke cabai kering.', -18]];
  return arena(g, { judul: 'Operasi Pasar Cabai', ikon: 'hasil/cabai', detik: 36, petunjuk: ['Harga cabai meroket. Lepas stok koperasi untuk menurunkannya.', 'Jaga jarum di zona hijau. Terlalu mahal, pembeli marah. Terlalu murah, petani rugi.', 'Tahan spasi atau tahan tombol untuk melepas stok. Stok terisi lagi kalau dilepas.'] }, (a) => {
    const { c, x } = kanvas(520, 210), teks = el('p', { class: 'balon' }, 'Pasar dibuka...'), tb = el('button', { class: 'utama besar' }, 'Tahan: lepas stok'); let p = 62, v = 6, stok = 100, baik = 0, total = 0, ev = 2; a.isi.append(teks, c, el('div', { class: 'aksi-main' }, tb)); const W = 520, H = 210, X = (h: number) => 20 + ((h - 10) / 130) * (W - 40);
    a.tiap((dt, t) => {
      if ((ev -= dt) < 0) { ev = 3.4 - t * 0.03; const k = pilih(kabar); teks.textContent = k[0]; v += k[1] * 0.55; g.suara.efek(k[1] > 0 ? 'gagal' : 'pilih'); }
      const lepas = a.tahan() && stok > 0; stok = batas(stok + (lepas ? -34 : 17) * dt, 0, 100); v += ((lepas ? -62 : 11) - v * 0.9) * dt; p = batas(p + v * dt, 10, 140); if (p === 10 || p === 140) v = 0;
      total += dt; const ok = p > 38 && p < 66; if (ok) baik += dt;
      x.fillStyle = '#fbf0d2'; x.fillRect(0, 0, W, H); [[10, 38, '#d99b3a'], [38, 66, '#5fa843'], [66, 140, '#c8423a']].forEach(([m, n, w]: any) => { x.fillStyle = w; x.fillRect(X(m), 96, X(n) - X(m), 40); });
      x.fillStyle = '#3b2218'; x.font = '600 14px "Baloo 2",sans-serif'; x.textAlign = 'center'; x.fillText('petani rugi', X(24), 154); x.fillText('harga wajar', X(52), 154); x.fillText('pembeli menjerit', X(103), 154);
      x.beginPath(); x.moveTo(X(p), 98); x.lineTo(X(p) - 11, 76); x.lineTo(X(p) + 11, 76); x.fill(); x.font = '800 24px "Baloo 2",sans-serif'; x.fillText(`Rp${Math.round(p)}.000/kg`, batas(X(p), 80, W - 80), 62);
      x.textAlign = 'left'; x.font = '600 14px "Baloo 2",sans-serif'; x.fillText('Stok koperasi', 20, 184); x.fillStyle = '#d8c79b'; x.fillRect(130, 172, W - 150, 16); x.fillStyle = stok < 20 ? '#c8423a' : '#7a1f24'; x.fillRect(130, 172, ((W - 150) * stok) / 100, 16);
      if (t > 36) a.selesai((baik / total) * 115, `Harga wajar selama ${Math.round((baik / total) * 100)} persen waktu. Bu Ratmi boleh jualan sambal lagi.`);
    });
  });
}

/** 4. Joget Kampung: ikuti panah sesuai irama lagu Pesta Panen. */
export function joget(g: Game) {
  const A = ['kiri', 'bawah', 'atas', 'kanan'], S = ['←', '↓', '↑', '→'], WR = ['#3f7fb0', '#2f7f6b', '#e6a22e', '#c8423a'];
  return arena(g, { judul: 'Joget Kampung', ikon: 'barang/angklung', detik: 34, petunjuk: ['Om Broto sedang siaran langsung. Penontonnya tiga, tapi semangatnya tiga ribu.', 'Tekan arah saat panah menyentuh garis. Bisa pakai tombol panah, WASD, atau sentuh jalurnya.'] }, (a) => {
    const { c, x } = kanvas(420, 300), info = el('p', { class: 'hitung' }), bpm = 132, ket = 60 / bpm, W = 420, H = 300, garis = 252; g.suara.musik('web/audio/musik/pesta_panen.wav');
    const nada: { t: number; j: number; s?: number }[] = []; let q = 3; while (q * ket < 31) { nada.push({ t: q * ket, j: Math.floor(Math.random() * 4) }); q += q < 24 ? 2 : Math.random() < 0.35 ? 0.5 : 1; }
    let skor = 0, kombo = 0, maks = 0, cap = '', capT = 0, now = 0, pose = 0; const kilat = [0, 0, 0, 0]; let img: any; g.aset.gambar('karakter').then((i) => (img = i));
    const pukul = (j: number) => { kilat[j] = 0.15; const n = nada.filter((k) => k.j === j && k.s === undefined).sort((u, v) => Math.abs(u.t - now) - Math.abs(v.t - now))[0]; if (!n) return; const d = Math.abs(n.t - now); if (d > 0.24) return; n.s = d < 0.1 ? 1 : 0.6; skor += n.s; kombo++; maks = Math.max(maks, kombo); cap = d < 0.1 ? 'MANTAP!' : 'Boleh'; capT = 0.5; pose = 1 - pose; g.suara.efek(`audio/instrumen/slendro/angklung_${j + 2}.wav`); };
    c.addEventListener('pointerdown', (e) => { const r = c.getBoundingClientRect(); pukul(batas(Math.floor(((e.clientX - r.left) / r.width) * 4), 0, 3)); }); a.tombol((n) => { const j = A.indexOf(n); if (j >= 0) pukul(j); }); a.isi.append(c, info);
    const orang = (k: string, X: number) => { if (!img) return; const r = g.aset.kotak(k); x.drawImage(img, r.x, r.y, r.w * 2, r.h * 2, X, 14, r.w * 1.6, r.h * 1.6); };
    a.tiap((dt, t) => {
      now = t; capT -= dt; x.fillStyle = '#4a1626'; x.fillRect(0, 0, W, H); for (let i = 0; i < 4; i++) { x.globalAlpha = 0.18 + Math.max(0, kilat[i]) * 3; x.fillStyle = WR[i]; x.fillRect(i * 105 + 3, 0, 99, H); x.globalAlpha = 1; kilat[i] -= dt; x.strokeStyle = '#fbf0d2'; x.lineWidth = 2; x.strokeRect(i * 105 + 24, garis - 28, 57, 56); }
      const gaya = kombo > 2 && pose; orang(`karakter/broto/${gaya ? 'senang' : `jalan_bawah_${Math.floor(t / ket) % 4}`}`, 128); orang(`karakter/${g.pemain.tokoh}/${kombo > 2 && !pose ? 'senang' : `jalan_bawah_${Math.floor(t / ket + 2) % 4}`}`, 232);
      x.textAlign = 'center'; x.textBaseline = 'middle'; for (const n of nada) { if (n.s === undefined && now - n.t > 0.26) { n.s = 0; kombo = 0; cap = 'Lewat'; capT = 0.4; } if (n.s !== undefined) continue; const Y = garis - (n.t - now) * 185; if (Y < -30) continue; x.fillStyle = WR[n.j]; x.beginPath(); x.roundRect(n.j * 105 + 26, Y - 26, 53, 52, 12); x.fill(); x.fillStyle = '#fff'; x.font = '800 32px sans-serif'; x.fillText(S[n.j], n.j * 105 + 52, Y + 1); }
      if (capT > 0) { x.fillStyle = '#ffe28a'; x.font = '800 30px "Baloo 2",sans-serif'; x.fillText(cap, W / 2, 130); } x.textBaseline = 'alphabetic'; info.textContent = `Kombo ${kombo} · terbaik ${maks}`;
      if (t > 33.5) a.selesai((skor / nada.length) * 105, `Kombo terpanjang ${maks}. Penonton naik jadi empat. Yang satu lagi ibunya Om Broto.`);
    });
  }).then((h) => { g.aturMusik(); return h; });
}

/** 5. Cek Kabar: fakta atau hoaks. */
export function kabar(g: Game) {
  return arena(g, { judul: 'Cek Kabar', ikon: 'barang/toa', detik: 75, petunjuk: ['Mang Kabar membawa lima kabar segar. Sebagian segar, sebagian basi sejak lahir.', 'Tentukan: fakta atau hoaks. Kiri untuk hoaks, kanan untuk fakta.'] }, (a) => {
    const soal = [...KABAR].sort(() => Math.random() - 0.5).slice(0, 5); let i = 0, benar = 0, jeda = false; const kartu = el('p', { class: 'balon besar' }), alas = el('p', { class: 'alasan' }), hit = el('p', { class: 'hitung' });
    const hoaks = el('button', { class: 'hoaks', onclick: () => jawab(false) }), fakta = el('button', { class: 'fakta', onclick: () => jawab(true) });
    const lukis = () => { jeda = false; kartu.textContent = soal[i].k; alas.textContent = ''; hit.textContent = `Kabar ${i + 1} dari 5 · benar ${benar}`; hoaks.textContent = 'Hoaks'; fakta.textContent = 'Fakta'; };
    const jawab = (b: boolean) => {
      if (jeda) { if (++i > 4) return a.selesai(benar * 20, `${benar} dari 5 benar. Mang Kabar berjanji membaca sampai habis. Besok.`); return lukis(); }
      const s = soal[i], ok = s.b === b; if (ok) benar++; g.suara.efek(ok ? 'dapat_barang' : 'batal');
      alas.textContent = `${ok ? 'Betul.' : 'Keliru.'} ${s.a}`; jeda = true; hoaks.textContent = fakta.textContent = 'Lanjut';
    };
    a.tombol((n) => { if (n === 'kiri') jawab(false); if (n === 'kanan' || (n === 'aksi' && jeda)) jawab(true); });
    a.isi.append(el('div', { class: 'baris-anak' }, g.aset.ikon('potret/kabar/4_kaget', 96), kartu), alas, hit, el('div', { class: 'aksi-main' }, hoaks, fakta)); lukis(); a.tiap((_, t) => { if (t > 75) a.selesai(benar * 20, 'Waktu habis. Kabarnya keburu menyebar.'); });
  });
}

/** 6. Hujan Brondolan: tangkap buah lepas, hindari durian. */
export function brondolan(g: Game) {
  return arena(g, { judul: 'Hujan Brondolan', ikon: 'hasil/brondolan', detik: 32, petunjuk: ['Juragan Samin mengguncang pohonnya. Tangkap yang jatuh dengan tampah.', 'Brondolan 1 poin, tandan 3 poin. Durian: jangan. Percayalah.', 'Geser kiri dan kanan, atau geser jari.'] }, (a) => {
    const { c, x } = kanvas(480, 300), W = 480, H = 300; let px = W / 2, poin = 0, sakit = 0, muncul = 0, img: any, tw: any; const jatuh: { k: string; x: number; y: number; v: number; r: number }[] = []; g.aset.gambar('ikon').then((i) => (img = i)); g.aset.gambar('alam').then((i) => (tw = i)); a.isi.append(c);
    c.addEventListener('pointermove', (e) => { const r = c.getBoundingClientRect(); px = ((e.clientX - r.left) / r.width) * W; }); c.style.touchAction = 'none';
    const gb = (i: any, k: string, X: number, Y: number, w: number) => { if (!i) return; const r = g.aset.kotak(k); x.drawImage(i, r.x, r.y, r.w * 2, r.h * 2, X - w / 2, Y - (w * r.h) / r.w / 2, w, (w * r.h) / r.w); };
    a.tiap((dt, t) => {
      px = batas(px + a.arah() * 420 * dt, 36, W - 36); sakit -= dt; if ((muncul -= dt) < 0) { muncul = Math.max(0.2, 0.62 - t * 0.013); const q = Math.random(); jatuh.push({ k: q < 0.2 ? 'buah/durian' : q < 0.4 ? 'hasil/sawit' : 'hasil/brondolan', x: 30 + Math.random() * (W - 60), y: 40, v: 95 + Math.random() * 60 + t * 3, r: Math.random() * 6 }); }
      const l = x.createLinearGradient(0, 0, 0, H); l.addColorStop(0, '#bfe3f0'); l.addColorStop(1, '#8fc25a'); x.fillStyle = l; x.fillRect(0, 0, W, H); for (let i = 0; i < 6; i++) gb(tw, 'tanaman/sawit/tahap_4', 40 + i * 80, 62 + (sakit > 0 ? Math.sin(t * 50) * 3 : 0), 124);
      for (const o of jatuh) { o.y += o.v * dt; gb(img, o.k, o.x, o.y, o.k.endsWith('brondolan') ? 28 : 38); if (o.y > H - 42 && o.y < H - 12 && Math.abs(o.x - px) < 40) { o.y = 999; if (o.k === 'buah/durian') { poin = Math.max(0, poin - 5); sakit = 0.5; g.suara.efek('gagal'); } else { poin += o.k === 'hasil/sawit' ? 3 : 1; g.suara.efek('pilih', 1 + Math.random() * 0.4); } } }
      for (let i = jatuh.length - 1; i >= 0; i--) if (jatuh[i].y > H + 30) jatuh.splice(i, 1);
      x.fillStyle = sakit > 0 ? '#c8423a' : '#b98f4a'; x.strokeStyle = '#5a3a20'; x.lineWidth = 3; x.beginPath(); x.ellipse(px, H - 24, 42, 13, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#e6c682'; x.beginPath(); x.ellipse(px, H - 27, 33, 7, 0, 0, 7); x.fill();
      x.fillStyle = '#3b2218'; x.textAlign = 'left'; x.font = '800 22px "Baloo 2",sans-serif'; x.fillText(`${poin} poin`, 12, H - 10); if (t > 32) a.selesai(poin * 1.7, `${poin} poin. ${sakit > -4 ? 'Kepalamu masih berbau durian.' : 'Tampahmu penuh.'}`);
    });
  });
}

/** 7. Memancing: hentikan pelampung di zona sambar. */
export function mancing(g: Game, mudah: number) {
  return arena(g, { judul: 'Memancing', ikon: 'alat/joran_besi', detik: 22, petunjuk: ['Tekan saat pelampung berada di zona hijau. Dua kali tepat, ikan naik.', 'Spasi atau sentuh. Kamu punya tiga kesempatan.'] }, (a) => {
    const { c, x } = kanvas(420, 150), W = 420; let kena = 0, coba = 0, f = 0, z = 0.4, lebar = 0.16 + mudah * 0.05, v = 0.85, posisi = 0; const info = el('p', { class: 'hitung' }, 'Tunggu... tunggu...'); let img: any; g.aset.gambar('ikon').then((i) => (img = i));
    const tarik = () => { coba++; if (Math.abs(posisi - z) < lebar / 2) { kena++; g.suara.efek('cebur'); info.textContent = 'Kena! Tahan...'; } else { g.suara.efek('batal'); info.textContent = 'Lepas. Ikannya tertawa.'; } if (kena >= 2) return a.selesai(100, 'Strike!'); if (coba >= 3) return a.selesai(0, 'Umpannya habis. Ikannya kenyang.'); z = 0.15 + Math.random() * 0.7; v += 0.28; lebar *= 0.86; };
    a.isi.append(c, info, el('div', { class: 'aksi-main' }, el('button', { class: 'utama besar', onclick: tarik }, 'Tarik!'))); a.tombol((n) => { if (n === 'aksi') tarik(); });
    a.tiap((dt, t) => { f += dt * v * 2.2; posisi = 0.5 + Math.sin(f) * 0.47; x.fillStyle = '#4a9fc0'; x.fillRect(0, 0, W, 150); x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 2; for (let i = 0; i < 4; i++) { x.beginPath(); for (let k = 0; k <= W; k += 12) x.lineTo(k, 26 + i * 34 + Math.sin(k * 0.04 + t * 2 + i) * 4); x.stroke(); } x.fillStyle = '#2b5f78'; x.beginPath(); x.roundRect(14, 62, W - 28, 28, 14); x.fill(); x.fillStyle = '#7ccf56'; x.beginPath(); x.roundRect(14 + (z - lebar / 2) * (W - 28), 62, lebar * (W - 28), 28, 10); x.fill(); if (img) { const r = g.aset.kotak('ikan/nila'); x.drawImage(img, r.x, r.y, r.w * 2, r.h * 2, 14 + posisi * (W - 28) - 22, 58, 44, 33); } if (t > 22) a.selesai(0, 'Terlalu lama. Ikannya pulang.'); });
  });
}
