/** Data peta. Satuan = petak. x ke timur, y ke selatan. Mengubah peta cukup di berkas ini. */
export type Rect = [number, number, number, number];
export type Bangunan = { k: string; x: number; y: number; nama?: string; ke?: string; aksi?: string };
export type Benda = { p: string; x: number; y: number; r?: number; aksi?: string; nama?: string; skala?: number; api?: boolean; t?: number };
/** Permukaan jalan. Petak jalan yang tidak disebut di `muka` adalah tanah. */
export type Muka = 'aspal' | 'cor' | 'paving' | 'kerikil';
export type Lajur = { z: number; arah: 1 | -1; isi: string[]; jeda: number };
export type Zona = {
  muka?: [Muka, Rect][]; zebra?: Rect[]; polisi?: Rect[]; lajur?: Lajur[]; rel?: number; sungai?: Rect;
  id: string; nama: string; w: number; h: number; alas: 'rumput' | 'pasir' | 'lantai'; lantai?: string; dinding?: string; dalam?: boolean;
  jalan?: Rect[]; pasir?: Rect[]; air?: Rect[]; kolam?: Rect[]; dermaga?: Rect[]; tebing?: [number, number, number, number, number][];
  terjun?: [number, number, number, number]; bangunan?: Bangunan[]; benda?: Benda[]; pohon?: [string, number, number][];
  sebar?: { p: string[]; a: Rect; n: number; jarak: number; r?: number }[]; plasma?: Rect; rintangan?: number; cari?: { t: string; a: Rect; n: number };
  pintu: { a: Rect; ke: string; x: number; y: number; nama?: string }[]; pagarSawit?: boolean; musik?: string; suasana?: string; peta?: [number, number];
};

/** Tiang lampu jalan: menyala sendiri saat gelap. Kepala lampunya menjorok ke kanan. */
const LAMPU = (t: [number, number][]): Benda[] => t.map(([x, y]) => ({ p: 'properti/lampu_jalan', x, y, r: 0.2 }));
/** Tiang listrik; kabel direntangkan antartiang yang berurutan. */
const TIANG = (t: [number, number][]): Benda[] => t.map(([x, y]) => ({ p: 'properti/tiang_listrik', x, y, r: 0.22 }));

export const ZONA: Record<string, Zona> = {
  kebun: {
    id: 'kebun', nama: 'Kebun Pemain', w: 80, h: 65, alas: 'rumput', pagarSawit: true, peta: [1, 1],
    muka: [['cor', [39, 12, 3, 54]], ['cor', [0, 31, 40, 2]], ['paving', [34, 10, 14, 2]]], air: [[64, 0, 2, 45], [64, 50, 2, 15]], kolam: [[58, 42, 14, 10]], sungai: [64, 0, 2, 65], dermaga: [[64, 24, 2, 2]],
    bangunan: [{ k: 'RUMAH', x: 40.5, y: 10, nama: 'Rumah', ke: 'dalam_rumah' }],
    benda: [{ p: 'properti/sumur', x: 47.5, y: 14.6, r: 0.8, aksi: 'sumur', nama: 'Sumur' }, { p: 'properti/jemuran_batik', x: 33, y: 13, r: 0.5 }, { p: 'properti/lesung', x: 35.6, y: 9.4, r: 0.6 }, { p: 'properti/bale_bale', x: 45, y: 9.6, r: 0.8 }, { p: 'properti/pot_tanaman', x: 37.6, y: 10.7, r: 0.3 }, { p: 'properti/pot_tanaman', x: 43.4, y: 10.7, r: 0.3 }, { p: 'properti/motor_biru', x: 43.8, y: 13.2, r: 0.7 },
      ...LAMPU([[38.3, 13.6], [38.3, 29.6], [38.3, 46], [38.3, 60]]), ...TIANG([[-8, 34], [6, 34], [20, 34], [34, 34], [43.4, 34]]), { p: 'properti/orang_sawah', x: 31, y: 27, r: 0.3 }, { p: 'properti/papan_kayu', x: 37.6, y: 62.6, r: 0.4, aksi: 'papan:kebun', nama: 'Papan' }, { p: 'properti/halte', x: 35, y: 57.6, r: 1.4, aksi: 'angkot', nama: 'Halte Angkot' }, { p: 'properti/teratai', x: 62, y: 46 }, { p: 'properti/teratai', x: 67, y: 49 }],
    pohon: [['beringin', 8, 9], ['mangga', 54, 12], ['rambutan', 58, 9], ['jambu', 61.4, 13], ['pisang', 51, 8], ['pisang', 53, 6.5], ['kelapa', 57, 45], ['kelapa', 74, 47], ['bambu', 73, 9], ['durian', 68.4, 10], ['kamboja', 32, 9]],
    sebar: [{ p: ['pohon/sawit'], a: [2, 38, 16, 24], n: 28, jarak: 3 }], rintangan: 150,
    pintu: [{ a: [38.5, 64, 4, 2], ke: 'pusat', x: 24, y: 2.2, nama: 'Pusat Desa' }, { a: [-1, 30.5, 1.8, 3], ke: 'hutan', x: 45.8, y: 19.6, nama: 'Kebun Sawit' }],
  },
  pusat: {
    id: 'pusat', nama: 'Pusat Desa', w: 48, h: 44, alas: 'rumput', pagarSawit: true, peta: [1, 2],
    muka: [['paving', [17, 14, 14, 9]], ['paving', [5, 14, 3, 3]], ['paving', [9, 13, 8, 4]], ['paving', [31, 14, 4, 3]], ['paving', [41, 14, 3, 3]], ['paving', [12, 7, 10, 2]], ['paving', [26, 7, 17, 2]], ['paving', [6, 29, 3, 4]], ['paving', [14, 29, 3, 4]], ['paving', [37, 29, 3, 4]], ['cor', [0, 33, 48, 3]], ['kerikil', [0, 37, 48, 3]], ['aspal', [22, 0, 4, 44]], ['aspal', [0, 17, 48, 4]]],
    zebra: [[19.9, 17, 1.6, 4], [26.5, 17, 1.6, 4], [22, 14.9, 4, 1.5], [22, 21.6, 4, 1.5]], rel: 38.5,
    lajur: [{ z: 18.8, arah: 1, isi: ['angkot', 'motor', 'mobil', 'motor', 'bus'], jeda: 5 }, { z: 20.8, arah: -1, isi: ['motor', 'mobil', 'angkot', 'motor', 'bus'], jeda: 5 }, { z: 34.2, arah: 1, isi: ['motor'], jeda: 14 }, { z: 35.6, arah: -1, isi: ['motor', 'motor', 'mobil'], jeda: 15 }],
    bangunan: [{ k: 'koperasi_desa', x: 6.5, y: 14, nama: 'Koperasi Desa', ke: 'dalam_koperasi' }, { k: 'warung', x: 15.5, y: 14, nama: 'Warung Bu Ratmi', aksi: 'warung' }, { k: 'balai_desa', x: 33, y: 14, nama: 'Balai Desa', ke: 'dalam_balai' }, { k: 'pandai_besi', x: 42.5, y: 14, nama: 'Pandai Besi', ke: 'dalam_pandai' },
      { k: 'ruko', x: 15.6, y: 7, nama: 'Ruko', aksi: 'papan:ruko' }, { k: 'minimarket', x: 30, y: 7, nama: 'Lestari Mart', aksi: 'toko' }, { k: 'rumah_petak', x: 38.4, y: 7, nama: 'Kontrakan', aksi: 'papan:kos' },
      { k: 'puskesmas', x: 7.5, y: 29, nama: 'Puskesmas', ke: 'dalam_puskesmas' }, { k: 'surau', x: 15.5, y: 29, nama: 'Surau', ke: 'dalam_surau' }, { k: 'pos_ronda', x: 31, y: 28.4, nama: 'Pos Ronda', aksi: 'ronda' }, { k: 'rumah_panggung', x: 38.5, y: 29, nama: 'Penginapan', ke: 'dalam_penginapan' }],
    benda: [{ p: 'properti/tiang_bendera', x: 20, y: 15.2, r: 0.3 }, { p: 'properti/gong_besar', x: 28.6, y: 15.4, r: 0.7, aksi: 'gong', nama: 'Gong' }, { p: 'properti/papan_kayu', x: 19, y: 23, r: 0.4, aksi: 'acara', nama: 'Papan Acara' }, { p: 'properti/gerobak_bakso', x: 11, y: 24, r: 0.8, aksi: 'pasar', nama: 'Lapak Cabai' },
      { p: 'properti/becak', x: 31.8, y: 24.2, r: 0.9 }, { p: 'properti/payung_adat', x: 29, y: 23.6, r: 0.3 }, { p: 'properti/umbul_umbul', x: 20.6, y: 11.6, r: 0.2 }, { p: 'properti/umbul_umbul', x: 27.6, y: 11.6, r: 0.2 }, { p: 'properti/truk_sawit', x: 11.4, y: 14.4, r: 1 }, { p: 'properti/tumpukan_sawit', x: 2.4, y: 15.2, r: 0.7 },
      ...LAMPU([[4, 16.4], [18, 16.4], [30, 16.4], [40, 16.4], [8, 21.8], [30.6, 21.8], [44, 21.8], [21.3, 10.4], [21.3, 30], [27, 36.6]]), ...TIANG([[-8, 22.6], [2, 22.6], [14, 22.6], [35, 22.6], [46, 22.6], [57, 22.6]]),
      { p: 'properti/halte', x: 39.6, y: 23.2, r: 1.4, aksi: 'angkot', nama: 'Halte Angkot' }, { p: 'properti/baliho', x: 43.4, y: 26, r: 0.9 }, { p: 'properti/motor_merah', x: 18.8, y: 14.6, r: 0.7 }, { p: 'properti/motor_biru', x: 20.4, y: 7.9, r: 0.7 }, { p: 'properti/motor_merah', x: 33.8, y: 8, r: 0.6 }, { p: 'properti/tong_sampah', x: 26.9, y: 7.3, r: 0.6 }, { p: 'properti/tong_sampah', x: 21, y: 24, r: 0.6 }, { p: 'properti/pot_tanaman', x: 30.6, y: 14.6, r: 0.3 }, { p: 'properti/pot_tanaman', x: 35.6, y: 14.6, r: 0.3 }, { p: 'properti/bangku', x: 16.6, y: 24.2, r: 0.7 },
      { p: 'properti/rambu_zebra', x: 21.4, y: 21.7, r: 0.2 }, { p: 'properti/rambu_kereta', x: 21.3, y: 36.8, r: 0.2 }, { p: 'properti/rambu_kereta', x: 26.8, y: 41.2, r: 0.2 }, { p: 'properti/rambu_banjir', x: 9.6, y: 32.6, r: 0.2 }, { p: 'properti/bale_bale', x: 34, y: 28.6, r: 0.8 }],
    pohon: [['beringin', 4, 7], ['kelapa', 2, 28], ['kelapa', 45, 31], ['kamboja', 19, 28], ['pisang', 28, 28.4], ['mangga', 45.4, 9], ['jambu', 9, 4], ['kamboja', 12, 42.6], ['pisang', 34, 42.8]],
    pintu: [{ a: [21.5, -1, 5, 1.8], ke: 'kebun', x: 40.5, y: 62.6, nama: 'Kebun' }, { a: [-1, 16, 1.8, 6], ke: 'hunian', x: 38.5, y: 14.4, nama: 'Kampung Sekolah' }, { a: [47.2, 16, 2, 6], ke: 'unggas', x: 2.2, y: 16.5, nama: 'Peternakan Ayam' },
      { a: [21.5, 43.2, 5, 2], ke: 'pantai', x: 20, y: 2.2, nama: 'Pantai' }, { a: [-1, 32.5, 1.8, 4], ke: 'hunian', x: 38.4, y: 29.6, nama: 'Kampung Sekolah' }, { a: [47.2, 32.5, 2, 4], ke: 'ternak', x: 2.2, y: 17.5, nama: 'Peternakan Bukit' }],
  },
  hunian: {
    id: 'hunian', nama: 'Kampung Sekolah', w: 40, h: 32, alas: 'rumput', pagarSawit: true, peta: [0, 2],
    muka: [['paving', [7, 12, 6, 3]], ['paving', [13, 10, 4, 5]], ['paving', [20, 12, 3, 3]], ['paving', [31, 12, 3, 3]], ['cor', [12, 18, 2, 10]], ['cor', [23, 18, 2, 10]], ['cor', [2, 28, 38, 3]], ['aspal', [0, 15, 40, 3]], ['aspal', [25, 0, 3, 15]]],
    air: [[35, 0, 3, 32]], sungai: [35, 0, 3, 32], zebra: [[9, 15, 1.8, 3]], polisi: [[5.6, 15, 0.45, 3], [14.2, 15, 0.45, 3], [16, 28, 0.4, 3]],
    lajur: [{ z: 16.4, arah: 1, isi: ['motor', 'angkot', 'motor', 'mobil'], jeda: 8 }, { z: 17.8, arah: -1, isi: ['motor', 'mobil', 'angkot'], jeda: 9 }],
    bangunan: [{ k: 'sekolah', x: 10, y: 12, nama: 'SD Negeri Lestari', ke: 'dalam_sekolah' }, { k: 'dapur_mbg', x: 21.5, y: 12, nama: 'Dapur MBG', ke: 'dalam_dapur' }, { k: 'kantor_bgn', x: 32.4, y: 12, nama: 'Kantor BGN', ke: 'dalam_bgn' },
      { k: 'rumah_desa', x: 7.5, y: 27, nama: 'Rumah Bu Ratmi', ke: 'dalam_warga' }, { k: 'rumah_panggung', x: 18.5, y: 27, nama: 'Rumah Mbah Wiryo', ke: 'dalam_dalang' }, { k: 'joglo', x: 29.6, y: 27.4, nama: 'Rumah Pak Lurah', ke: 'dalam_warga' }],
    benda: [{ p: 'properti/tiang_bendera', x: 5, y: 13.6, r: 0.3 }, { p: 'properti/mobil_mbg', x: 17.4, y: 13.4, r: 1.1 }, { p: 'properti/meja_makan', x: 14.8, y: 13.4, r: 0.9 }, { p: 'properti/meja_makan', x: 14.8, y: 11.4, r: 0.9 }, { p: 'properti/jemuran_batik', x: 3.4, y: 26.8, r: 0.5 }, { p: 'properti/gentong', x: 10.4, y: 26.6, r: 0.4 }, { p: 'properti/becak', x: 21.6, y: 25.4, r: 0.9 },
      ...LAMPU([[3, 14.4], [18.8, 14.4], [29.2, 14.4], [11.4, 24], [25.6, 26.6], [33.6, 18.7]]), ...TIANG([[-8, 19], [3, 19], [15.6, 19], [27.4, 19], [39, 19], [50, 19]]),
      { p: 'properti/gapura_gang', x: 26.5, y: 5 }, { p: 'properti/spanduk', x: 19.4, y: 20.6, r: 0.3 }, { p: 'properti/rambu_sekolah', x: 7.2, y: 14.7, r: 0.2 }, { p: 'properti/rambu_sekolah', x: 11.6, y: 18.6, r: 0.2 }, { p: 'properti/rambu_banjir', x: 33.4, y: 27.6, r: 0.2 }, { p: 'properti/tong_sampah', x: 24, y: 11.6, r: 0.6 }, { p: 'properti/motor_merah', x: 28.8, y: 12.6, r: 0.6 }, { p: 'properti/motor_biru', x: 14.6, y: 26.9, r: 0.6 }, { p: 'properti/pot_tanaman', x: 5.2, y: 27.3, r: 0.3 }, { p: 'properti/pot_tanaman', x: 21.6, y: 27.4, r: 0.3 }, { p: 'properti/bangku', x: 6.4, y: 20, r: 0.7 }, { p: 'properti/halte', x: 7.6, y: 20.8, r: 1.4, aksi: 'angkot', nama: 'Halte Angkot' }],
    pohon: [['mangga', 2.5, 10], ['jambu', 39, 10], ['pisang', 16, 23], ['kamboja', 27.6, 22], ['kelapa', 39.2, 24], ['rambutan', 2.6, 23.4]],
    pintu: [{ a: [39.2, 14, 2, 4.6], ke: 'pusat', x: 2.2, y: 21.6, nama: 'Pusat Desa' }, { a: [39.2, 27.5, 2, 4], ke: 'pusat', x: 2.2, y: 34.6, nama: 'Pusat Desa' }, { a: [24.5, -1, 4, 1.8], ke: 'hutan', x: 23.5, y: 37.6, nama: 'Kebun Sawit' }],
  },
  unggas: {
    id: 'unggas', nama: 'Peternakan Ayam', w: 40, h: 32, alas: 'rumput', pagarSawit: true, peta: [2, 2],
    muka: [['cor', [0, 15, 36, 3]], ['cor', [15, 12, 3, 3]], ['cor', [22, 12, 13, 3]]], kolam: [[29, 20, 8, 5]], lajur: [{ z: 17.2, arah: -1, isi: ['motor'], jeda: 26 }],
    bangunan: [{ k: 'rumah_desa', x: 16.5, y: 12, nama: 'Kios Unggas', aksi: 'ternak:kandang_ayam' }, { k: 'kandang_ayam', x: 28.5, y: 12 }, { k: 'kandang_ayam', x: 33, y: 12 }, { k: 'kandang_ayam', x: 23.6, y: 12 }],
    benda: [{ p: 'properti/lesung', x: 20, y: 13, r: 0.6 }, { p: 'properti/gentong', x: 12, y: 12.4, r: 0.4 }, { p: 'properti/motor_merah', x: 13.4, y: 13.6, r: 0.6 }, ...LAMPU([[13, 18.7], [25.4, 18.7]]), ...TIANG([[-6, 14.2], [7, 14.2], [20.4, 14.4]]), ...Array.from({ length: 14 }, (_, i) => ({ p: 'properti/pagar_bambu', x: 20 + i, y: 28, r: 0.5 })), { p: 'properti/teratai', x: 34, y: 23 }],
    pohon: [['kelapa', 5, 9], ['pisang', 8, 10], ['pisang', 9.4, 8.6], ['mangga', 6, 25], ['bambu', 38, 27]], sebar: [{ p: ['properti/semak'], a: [2, 20, 14, 10], n: 9, jarak: 2 }],
    pintu: [{ a: [-1, 14.5, 1.8, 4], ke: 'pusat', x: 45.8, y: 21.6, nama: 'Pusat Desa' }],
  },
  ternak: {
    id: 'ternak', nama: 'Peternakan Bukit', w: 48, h: 36, alas: 'rumput', pagarSawit: true, peta: [2, 3],
    muka: [['cor', [0, 16, 36, 3]], ['cor', [28, 12, 3, 4]]], jalan: [[11, 12, 3, 4]], tebing: [[0, 0, 48, 4, 2.4], [40, 4, 8, 8, 1.6]], kolam: [[33, 25, 10, 7]], lajur: [{ z: 17.4, arah: 1, isi: ['motor'], jeda: 30 }],
    bangunan: [{ k: 'kandang', x: 12.5, y: 12, nama: 'Kios Ternak', aksi: 'ternak:kandang' }, { k: 'rumah_gadang', x: 29.5, y: 12, nama: 'Rumah Teh Euis', ke: 'dalam_warga' }],
    benda: [{ p: 'properti/gentong', x: 17, y: 12, r: 0.4 }, ...LAMPU([[9, 19.7], [26, 19.7]]), ...TIANG([[-6, 15.2], [6.4, 15.2], [20, 15.2]]), { p: 'properti/teratai', x: 37, y: 28 }, ...Array.from({ length: 20 }, (_, i) => ({ p: 'properti/pagar_kayu', x: 5 + i, y: 32, r: 0.5 }))],
    pohon: [['beringin', 37.4, 14.6], ['mangga', 23, 10], ['jambu', 4, 11], ['kelapa', 31, 26], ['kelapa', 45, 27]], sebar: [{ p: ['properti/batu', 'properti/semak'], a: [2, 21, 28, 10], n: 12, jarak: 3 }],
    pintu: [{ a: [-1, 15.5, 1.8, 4], ke: 'pusat', x: 45.8, y: 34.6, nama: 'Pusat Desa' }],
  },
  hutan: {
    id: 'hutan', nama: 'Kebun Sawit', w: 48, h: 40, alas: 'rumput', pagarSawit: true, peta: [0, 1],
    muka: [['cor', [22, 0, 3, 18]], ['cor', [36, 15, 10, 3]], ['aspal', [0, 18, 48, 3]], ['aspal', [22, 21, 3, 19]]], jalan: [[25, 6, 14, 3], [36, 9, 2, 6]], air: [[32, 0, 3, 40]], sungai: [32, 0, 3, 40], plasma: [2, 2, 44, 36],
    lajur: [{ z: 19.3, arah: 1, isi: ['truk', 'motor'], jeda: 15 }, { z: 20.7, arah: -1, isi: ['motor', 'truk', 'mobil'], jeda: 16 }],
    bangunan: [{ k: 'pabrik_sawit', x: 41.2, y: 15, nama: 'Pabrik Sawit', aksi: 'pabrik' }],
    benda: [{ p: 'properti/truk_sawit', x: 29.6, y: 16.6, r: 1.1 }, { p: 'properti/tumpukan_sawit', x: 45.6, y: 15.8, r: 0.7 }, { p: 'properti/tumpukan_sawit', x: 27.4, y: 10.6, r: 0.7 }, { p: 'properti/papan_kayu', x: 20.6, y: 16.8, r: 0.4, aksi: 'papan:sawit', nama: 'Papan' }, ...LAMPU([[26, 17.4], [21, 21.8], [37.4, 21.8], [21.2, 34]])],
    pohon: [['bambu', 4, 36], ['bambu', 8, 37.4], ['bambu', 13, 36.6]], cari: { t: 'hutan', a: [2, 30, 19, 8], n: 7 },
    pintu: [{ a: [47.2, 17.5, 2, 4], ke: 'kebun', x: 2.2, y: 32, nama: 'Kebun' }, { a: [21.5, 39.2, 4, 2], ke: 'hunian', x: 26.5, y: 2.2, nama: 'Kampung Sekolah' }, { a: [21.5, -1, 4, 1.8], ke: 'gunung', x: 23.5, y: 45.6, nama: 'Gunung' }],
  },
  gunung: {
    id: 'gunung', nama: 'Gunung', w: 48, h: 48, alas: 'rumput', peta: [0, 0], pagarSawit: false,
    muka: [['cor', [22, 28, 3, 20]]], jalan: [[22, 12, 3, 17], [8, 12, 17, 3], [8, 8, 3, 5], [24, 30, 16, 3], [10, 28, 14, 3]], kolam: [[28, 9, 17, 12], [37, 34, 7, 6]], air: [[32, 19, 3, 29]], sungai: [32, 20, 3, 28],
    tebing: [[0, 0, 48, 7, 4], [0, 7, 7, 14, 3], [45, 7, 3, 20, 2.6], [12, 0, 14, 5, 6.5]], terjun: [36, 7.05, 5, 4],
    bangunan: [{ k: 'rumah_desa', x: 11.5, y: 28, nama: 'Pondok Tukang Kayu', ke: 'dalam_kayu' }],
    benda: [{ p: 'properti/tungku', x: 9.5, y: 8.4, r: 0.6, aksi: 'zona:tambang:10:11', nama: 'Mulut Tambang' }, { p: 'properti/bale_bale', x: 38.6, y: 33.8, r: 0.8, aksi: 'mandi', nama: 'Pemandian Air Panas' }, { p: 'properti/batu', x: 36.4, y: 36.6, r: 0.5 }, { p: 'properti/batu', x: 44.6, y: 37, r: 0.5 }, { p: 'properti/teratai', x: 33, y: 16 }, { p: 'properti/teratai', x: 41, y: 17 },
      { p: 'properti/obor', x: 7.6, y: 9, api: true }, ...LAMPU([[21.2, 27.6], [21.2, 41]]), { p: 'properti/tunggul', x: 15.4, y: 27.6, r: 0.5 }, { p: 'properti/tunggul', x: 17, y: 27.2, r: 0.5 }, { p: 'properti/canang_sari', x: 13, y: 16 }],
    sebar: [{ p: ['pohon/bambu', 'pohon/durian', 'pohon/mangga', 'pohon/beringin'], a: [2, 33, 19, 13], n: 15, jarak: 4 }, { p: ['pohon/bambu', 'pohon/durian', 'pohon/rambutan'], a: [26, 41, 19, 6], n: 9, jarak: 3.6 }, { p: ['pohon/durian', 'pohon/bambu'], a: [8, 17, 13, 9], n: 7, jarak: 4 }, { p: ['properti/batu', 'properti/semak'], a: [8, 16, 36, 30], n: 20, jarak: 2.4 }], cari: { t: 'hutan', a: [8, 16, 14, 28], n: 6 },
    pintu: [{ a: [21.5, 47.2, 4, 2], ke: 'hutan', x: 23.5, y: 2.2, nama: 'Kebun Sawit' }],
  },
  pantai: {
    id: 'pantai', nama: 'Pantai', w: 40, h: 28, alas: 'pasir', peta: [1, 3], muka: [['aspal', [18, 0, 4, 7]], ['paving', [16, 7, 8, 2]]], air: [[-20, 18, 80, 30], [0, 0, 3, 19]], sungai: [0, 0, 3, 17], dermaga: [[18, 16, 4, 9]],
    bangunan: [{ k: 'rumah_panggung', x: 9, y: 11, nama: 'Rumah Daeng Basri', ke: 'dalam_warga' }, { k: 'perahu', x: 26.5, y: 23.5 }],
    benda: [{ p: 'properti/payung_adat', x: 27, y: 13, r: 0.3 }, { p: 'properti/bale_bale', x: 28.6, y: 13.4, r: 0.8 }, { p: 'properti/gerobak_bakso', x: 32, y: 9, r: 0.8, aksi: 'warung', nama: 'Warung Pantai' }, ...LAMPU([[17.2, 3.4]]), { p: 'properti/halte', x: 25.4, y: 5, r: 1.4, aksi: 'angkot', nama: 'Halte Angkot' }, { p: 'properti/tong_sampah', x: 23.4, y: 9.6, r: 0.6 }, { p: 'properti/motor_merah', x: 16, y: 6, r: 0.6 }, { p: 'properti/obor', x: 17.4, y: 15, api: true }, { p: 'properti/obor', x: 22.6, y: 15, api: true }, { p: 'properti/batu', x: 4.4, y: 16.5, r: 0.5 }, { p: 'properti/batu', x: 36, y: 16, r: 0.5 }],
    pohon: [['kelapa', 13.4, 6], ['kelapa', 14, 13], ['kelapa', 24, 11.6], ['kelapa', 35, 12], ['kelapa', 37.6, 8], ['kelapa', 5.6, 14]],
    pintu: [{ a: [17.5, -1, 5, 1.8], ke: 'pusat', x: 24, y: 41.8, nama: 'Pusat Desa' }],
  },
  tambang: {
    id: 'tambang', nama: 'Tambang', w: 20, h: 13, alas: 'lantai', lantai: 'ubin/tanah/lumpur', dinding: 'batu', dalam: true, cari: { t: 'tambang', a: [1.5, 2, 17, 8.5], n: 12 }, benda: [{ p: 'properti/obor', x: 4, y: 1.2, api: true }, { p: 'properti/obor', x: 16, y: 1.2, api: true }],
    pintu: [{ a: [8.5, 12.3, 3, 1.4], ke: 'gunung', x: 9.5, y: 9.8, nama: 'Keluar' }],
  },
};

type Dalam = { nama: string; w?: number; h?: number; lantai: string; dinding: string; benda: Benda[]; asal: [string, number, number] };
const D: Record<string, Dalam> = {
  rumah: { nama: 'Rumahmu', lantai: 'ubin/lantai/papan_jati', dinding: 'ubin/dinding/gedek', asal: ['kebun', 40.5, 11.2], benda: [{ p: 'properti/bale_bale', x: 2.4, y: 2.4, r: 0.8, aksi: 'tidur', nama: 'Tidur' }, { p: 'properti/tungku', x: 8.4, y: 1.8, r: 0.6, aksi: 'dapur', nama: 'Tungku' }, { p: 'properti/gentong', x: 6.7, y: 1.6, r: 0.4 }, { p: 'properti/papan_kayu', x: 5, y: 1.6, r: 0.4, aksi: 'simpan', nama: 'Buku Harian' }] },
  koperasi: { nama: 'Koperasi Desa', w: 12, lantai: 'ubin/lantai/tegel_kunci', dinding: 'ubin/dinding/kapur', asal: ['pusat', 6.5, 15.2], benda: [{ p: 'properti/loket', x: 6, y: 3.2, r: 1.3, aksi: 'koperasi', nama: 'Loket Koperasi' }, { p: 'properti/tumpukan_sawit', x: 1.6, y: 4.4, r: 0.7 }, { p: 'properti/rak_sembako', x: 1.5, y: 1.5, r: 0.7 }, { p: 'properti/rak_sembako', x: 3.3, y: 1.5, r: 0.7 }, { p: 'properti/rak_sembako', x: 10.4, y: 1.5, r: 0.7 }, { p: 'properti/gentong', x: 10.9, y: 4.6, r: 0.4 }] },
  balai: { nama: 'Balai Desa', w: 14, h: 9, lantai: 'ubin/lantai/tegel_merah', dinding: 'ubin/dinding/kapur', asal: ['pusat', 33, 15.2], benda: [{ p: 'properti/gong_besar', x: 2, y: 2, r: 0.7 }, { p: 'properti/saron', x: 12, y: 2, r: 0.8 }, { p: 'properti/payung_adat', x: 5, y: 2, r: 0.2 }, { p: 'properti/payung_adat', x: 9, y: 2, r: 0.2 }, { p: 'properti/podium', x: 7, y: 3.4, r: 0.5, aksi: 'pidato', nama: 'Podium Pidato' }] },
  pandai: { nama: 'Bengkel Bang Togar', lantai: 'ubin/lantai/papan_ulin', dinding: 'ubin/dinding/bata', asal: ['pusat', 42.5, 15.2], benda: [{ p: 'properti/tungku', x: 5, y: 2, r: 0.7, aksi: 'pandai', nama: 'Tempa Alat' }, { p: 'properti/tunggul', x: 7, y: 3, r: 0.4, aksi: 'tukang', nama: 'Pesan Bangunan' }] },
  puskesmas: { nama: 'Puskesmas', lantai: 'ubin/lantai/tegel_catur', dinding: 'ubin/dinding/papan_biru', asal: ['pusat', 7.5, 30.2], benda: [{ p: 'properti/bale_bale', x: 2.4, y: 2.4, r: 0.8, aksi: 'periksa', nama: 'Periksa' }, { p: 'properti/bale_bale', x: 7.6, y: 2.4, r: 0.8 }] },
  surau: { nama: 'Surau', lantai: 'ubin/lantai/tikar_pandan', dinding: 'ubin/dinding/kapur', asal: ['pusat', 15.5, 30.2], benda: [{ p: 'properti/gentong', x: 1.2, y: 1.6, r: 0.4 }] },
  penginapan: { nama: 'Penginapan', w: 12, lantai: 'ubin/lantai/papan_jati', dinding: 'ubin/dinding/papan', asal: ['pusat', 38.5, 30.2], benda: [{ p: 'properti/saron', x: 6, y: 2, r: 0.8, aksi: 'joget', nama: 'Panggung Joget' }, { p: 'properti/bale_bale', x: 2.4, y: 4.4, r: 0.8 }, { p: 'properti/bale_bale', x: 9.6, y: 4.4, r: 0.8 }] },
  sekolah: { nama: 'Ruang Makan Sekolah', w: 14, h: 9, lantai: 'ubin/lantai/tegel_merah', dinding: 'ubin/dinding/kapur', asal: ['hunian', 10, 13.2], benda: [{ p: 'properti/meja_makan', x: 3.4, y: 4, r: 0.9 }, { p: 'properti/meja_makan', x: 10.6, y: 4, r: 0.9 }, { p: 'properti/meja_makan', x: 3.4, y: 6.4, r: 0.9 }, { p: 'properti/meja_makan', x: 10.6, y: 6.4, r: 0.9 }, { p: 'properti/papan_tulis', x: 4, y: 0.3, t: 1.1 }, { p: 'properti/loket', x: 7, y: 2.4, r: 1.2, aksi: 'antar', nama: 'Bagikan MBG' }] },
  dapur: { nama: 'Dapur MBG', w: 12, lantai: 'ubin/lantai/tegel_catur', dinding: 'ubin/dinding/kapur', asal: ['hunian', 21.5, 13.2], benda: [{ p: 'properti/tungku', x: 4, y: 2, r: 0.7, aksi: 'mbg', nama: 'Masak MBG' }, { p: 'properti/tungku', x: 6, y: 2, r: 0.7, aksi: 'mbg', nama: 'Masak MBG' }, { p: 'properti/meja_makan', x: 9.4, y: 3, r: 0.9 }, { p: 'properti/rak_sembako', x: 10.6, y: 1.4, r: 0.7 }, { p: 'properti/gentong', x: 1.4, y: 1.6, r: 0.4 }] },
  bgn: { nama: 'Kantor BGN', w: 12, lantai: 'ubin/lantai/tegel_catur', dinding: 'ubin/dinding/papan_biru', asal: ['hunian', 32.5, 13.2], benda: [{ p: 'properti/rak_sembako', x: 10.6, y: 1.5, r: 0.7 }, { p: 'properti/papan_tulis', x: 6, y: 1.9, r: 0.8, aksi: 'bgn', nama: 'Papan Nilai Dapur' }, { p: 'properti/meja_makan', x: 2.6, y: 3, r: 0.9 }] },
  warga: { nama: 'Rumah Warga', lantai: 'ubin/lantai/papan_jati', dinding: 'ubin/dinding/gedek', asal: ['hunian', 7.5, 28.2], benda: [{ p: 'properti/bale_bale', x: 2.4, y: 2.4, r: 0.8 }, { p: 'properti/tungku', x: 8, y: 1.8, r: 0.6 }, { p: 'properti/gentong', x: 6.4, y: 1.6, r: 0.4 }] },
  dalang: { nama: 'Rumah Dalang', lantai: 'ubin/lantai/tikar_pandan', dinding: 'ubin/dinding/papan', asal: ['hunian', 18.5, 28.2], benda: [{ p: 'properti/saron', x: 3, y: 2, r: 0.8 }, { p: 'properti/gong_besar', x: 7.6, y: 2, r: 0.7 }] },
  kayu: { nama: 'Pondok Tukang Kayu', lantai: 'ubin/lantai/papan_ulin', dinding: 'ubin/dinding/papan', asal: ['gunung', 11.5, 29.2], benda: [{ p: 'properti/tunggul', x: 7, y: 2.4, r: 0.5, aksi: 'tukang', nama: 'Pesan Bangunan' }, { p: 'properti/bale_bale', x: 2.4, y: 2.4, r: 0.8 }] },
};
for (const [k, d] of Object.entries(D)) {
  const w = d.w ?? 10, h = d.h ?? 8, id = 'dalam_' + k;
  const hias: Benda[] = [{ p: 'properti/jendela_dinding', x: w / 2 - 2.4, y: 0.24, t: 1.35 }, { p: 'properti/jendela_dinding', x: w / 2 + 2, y: 0.24, t: 1.35 }, { p: 'properti/pelita', x: 0.55, y: h - 1.2, r: 0.2, api: true }, { p: 'properti/pelita', x: w - 0.55, y: h - 1.2, r: 0.2, api: true }].filter((q) => k !== 'sekolah' || q.x !== w / 2 - 2.4);
  ZONA[id] = { id, nama: d.nama, w, h, alas: 'lantai', lantai: d.lantai, dinding: d.dinding, dalam: true, benda: [...d.benda, ...hias], pintu: [{ a: [w / 2 - 1.3, h - 0.7, 2.6, 1.4], ke: d.asal[0], x: d.asal[1], y: d.asal[2], nama: 'Keluar' }] };
}
/** Geser titik dari badan jalan aspal ke tepinya, supaya warga tidak mengobrol di tengah lalu lintas. */
export function tepiJalan(z: string, x: number, y: number): [number, number] {
  for (let n = 0; n < 3; n++) for (const [m, [a, b, w, h]] of ZONA[z].muka ?? []) if (m === 'aspal' && x > a - 0.3 && x < a + w + 0.3 && y > b - 0.3 && y < b + h + 0.3) { if (w >= h) y = y < b + h / 2 ? b - 0.45 : b + h + 0.75; else x = x < a + w / 2 ? a - 0.7 : a + w + 0.7; }
  return [x, y];
}
/** Titik muncul di dalam bangunan. */
export const masuk = (id: string) => ({ x: ZONA[id].w / 2, y: ZONA[id].h - 1.6 });
export const URUTAN = ['kebun', 'pusat', 'hunian', 'unggas', 'ternak', 'hutan', 'gunung', 'pantai'];
