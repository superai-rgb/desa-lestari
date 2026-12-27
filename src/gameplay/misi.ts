import type { Game } from '../core/game';
/** Rangkaian misi. selesai() diperiksa terus; hadiah diberikan sekali. */
export const MISI: { n: string; t: (g: Game) => string; selesai: (g: Game) => boolean; hadiah: number; barang?: [string, number]; pada?: string }[] = [
  { n: 'Kenalan dulu', t: () => 'Temui Pak Kasdi di Koperasi Desa. Dari kebun, jalan ke selatan.', selesai: (g) => !!g.G.bendera.kasdi, hadiah: 2000, pada: 'kasdi' },
  { n: 'Dari warga untuk warga', t: () => 'Daftar jadi anggota koperasi di loket (Rp10.000).', selesai: (g) => g.desa.s.koperasi.anggota, hadiah: 3000 },
  { n: 'Sejauh mata sawit', t: (g) => (g.desa.jumlah('egrek') ? `Petik tandan di Kebun Sawit: ${Math.min(5, g.G.bendera.sawit || 0)} dari 5.` : 'Minta egrek ke Juragan Samin di Kebun Sawit, barat kebunmu.'), selesai: (g) => (g.G.bendera.sawit || 0) >= 5, hadiah: 5000, pada: 'samin' },
  { n: 'Jual ke koperasi', t: () => 'Jual tandan sawit di loket koperasi. Harganya beda tiap hari.', selesai: (g) => !!g.G.bendera.jualSawit, hadiah: 3000 },
  { n: 'Kebun sendiri', t: (g) => `Tanam benih di kebunmu: ${Math.min(6, Object.values<any>(g.desa.s.lahan).filter((p) => p.tanaman).length)} dari 6 petak.`, selesai: (g) => Object.values<any>(g.desa.s.lahan).filter((p) => p.tanaman).length >= 6, hadiah: 4000, barang: ['pupuk', 6] },
  { n: 'Dapur mengepul', t: () => 'Masak menu lengkap di Dapur MBG, Kampung Sekolah. Bahan ada di loket koperasi.', selesai: (g) => !!g.desa.s.mbg.siap || g.desa.s.mbg.antar > 0, hadiah: 4000, pada: 'mamat' },
  { n: 'Antrean ompreng', t: () => 'Bagikan makanan di sekolah, hari Senin sampai Jumat pukul 6 sampai 12.', selesai: (g) => g.desa.s.mbg.antar > 0, hadiah: 6000, pada: 'kadar' },
  { n: 'Buah yang bisa bicara', t: () => 'Ujang melihat buah berjalan di Kebun Sawit. Cari sampai ketemu.', selesai: (g) => !!g.G.bendera.brondol, hadiah: 5000, pada: 'ujang' },
  { n: 'Cek dulu baru sebar', t: () => 'Main Cek Kabar dengan Mang Kabar. Minimal 3 benar.', selesai: (g) => (g.G.rekor.kabar || 0) >= 60, hadiah: 4000, pada: 'kabar' },
  { n: 'Podium goyang', t: () => 'Dengarkan pidato Pak Lurah di Balai Desa. Raih skor 50 di Bursa Kampung.', selesai: (g) => (g.G.rekor.bursa || 0) >= 50, hadiah: 5000, pada: 'lurah' },
  { n: 'Panen pertama', t: () => 'Panen hasil kebunmu sendiri.', selesai: (g) => !!g.G.bendera.panen, hadiah: 5000 },
  { n: 'Dapur bintang lima', t: (g) => `Kumpulkan 15 bintang dari BGN: ${Math.min(15, g.desa.s.mbg.bintang)} dari 15.`, selesai: (g) => g.desa.s.mbg.bintang >= 15, hadiah: 20000, pada: 'nurul' },
  { n: 'Tukang datang', t: () => 'Pesan satu bangunan di Bang Togar.', selesai: (g) => !!g.desa.s.proyek || g.desa.s.bangunan.length > 1, hadiah: 10000, pada: 'togar' },
  { n: 'Desa Lestari', t: (g) => `Bersahabat dengan 5 warga: ${Object.values<any>(g.desa.s.teman).filter((n) => n >= 250).length} dari 5.`, selesai: (g) => Object.values<any>(g.desa.s.teman).filter((n) => n >= 250).length >= 5, hadiah: 50000 },
];
