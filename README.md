# Desa Lestari

Game simulasi bertani 2.5D di kampung pinggiran Jabodetabek: sawah, sawit, koperasi, dapur sekolah, angkot, kereta, dan bursa kampung. Three.js, TypeScript, Vite. Semua tokoh, merek, dan ucapan di dalamnya fiktif.

![Pusat desa](docs/tangkapan/pusat_desa_pagi.jpg)

## Menjalankan
```bash
npm ci
npm run dev      # http://localhost:5173
npm run build    # hasil di dist/
npm run preview
```
Butuh Node 22 atau lebih baru.

## Memasang di GitHub Pages
1. Buat repository kosong di GitHub, lalu dari folder ini:
   ```bash
   git init -b main
   git add .
   git commit -m "Desa Lestari"
   git remote add origin https://github.com/NAMA/REPO.git
   git push -u origin main
   ```
2. Di repository: Settings → Pages → Source, pilih **GitHub Actions**.
3. Buka tab Actions, tunggu "Deploy ke GitHub Pages" selesai. Kalau push pertama terjadi sebelum langkah 2, jalankan ulang alurnya dari sana.
4. Buka `https://NAMA.github.io/REPO/`.

Path aset relatif, jadi nama repository tidak perlu ditulis di mana pun. Pull request hanya menjalankan build, tidak mengubah situs.

## Kendali
| Aksi | Papan ketik | Gamepad | Sentuh |
|---|---|---|---|
| Jalan | WASD atau panah | stik kiri | joystick |
| Aksi | E, Spasi, Enter, klik | A | tombol Aksi |
| Lari | Shift | X | tombol Lari |
| Pilih alat | 1 sampai 0, Q, R | LB, RB | ketuk kotak alat |
| Menu, peta | Tab, M | Start, Select | foto tokoh, peta kecil |
| Zoom | roda tetikus, + dan - | | Setelan |

Semua tombol papan ketik bisa diganti di Menu → Setelan.

## Susunan kode
| Folder | Isi |
|---|---|
| `src/config` | kamera, mutu gambar, tombol |
| `src/map` | data zona, pemuat dunia, jalan dan kabel |
| `src/renderer` | tanah, air, sprite, partikel, cahaya, pascaproses |
| `src/events` | cuaca per jam, lalu lintas dan kereta, tujuh minigame |
| `src/gameplay` | aturan desa, aksi pemain, misi |
| `src/dialogue` | warga, jadwal, ucapan |
| `src/core`, `src/ui`, `src/save`, `src/audio`, `src/input`, `src/camera` | sesuai namanya |

Peta diubah di `src/map/zona.ts`. Aset dibangun ulang dari `sumber/assets_nusantara.json` dengan `npm run aset` (butuh Python, numpy, opencv-python).

## Simpanan
Tersimpan di peramban perangkat itu saja (IndexedDB). Untuk pindah perangkat, pakai Menu → Simpan → Salin kode. Tidak ada server dan tidak ada multipemain.

## Dokumen
- `docs/LAPORAN_QA.md`: yang diuji, yang belum, dan kinerjanya
- `docs/LAPORAN_ASET.md`: aset terpakai dan belum terpakai, ukuran
- `docs/katalog_aset.jpg`: semua gambar dalam satu lembar

Huruf Baloo 2 berlisensi SIL OFL 1.1 (paket `@fontsource-variable/baloo-2`).
