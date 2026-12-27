# Laporan uji

Diuji 27 Desember 2026 pada hasil `npm run build`, disajikan dari subpath `/desa-lestari/` seperti GitHub Pages, di Chromium headless.

## Batas pengujian
- Peramban ujinya memakai perender perangkat lunak (tanpa GPU). **Kecepatan gambar di laptop dan ponsel sungguhan belum diukur.**
- Ponsel diuji lewat emulasi layar dan sentuhan, bukan perangkat fisik. Safari dan Firefox belum dicoba.
- Gamepad diuji dengan masukan tiruan, bukan alat fisik.
- Musik dan efek diperiksa bisa dimuat tanpa galat, tetapi belum didengarkan manusia.
- Belum di-deploy: tidak ada akun GitHub yang terhubung saat proyek ini dibuat.

## Lulus
| Bagian | Yang diperiksa |
|---|---|
| Mulai | Layar judul, pilih tokoh, dialog pembuka, keluar rumah dengan papan ketik |
| Gerak | Papan ketik, joystick sentuh, gamepad tiruan, tabrakan, pindah zona |
| Peta | Semua titik interaksi, pintu, pohon panen, dan jadwal warga terjangkau di 19 zona dan ruangan |
| Bertani | Cangkul, tanam, siram, tumbuh, panen; semua tanaman dan resep diuji di mesin aturan |
| Sawit | Panen plasma, brondolan jatuh dan dipungut, jual di koperasi, harga harian |
| Koperasi, MBG, BGN | Daftar anggota, empat loket, masak menu lengkap, antar, nilai |
| Ternak dan bangunan | Pesan kandang, taruh, selesai dibangun, beli, beri pakan, telur setiap hari |
| Cuaca | Awan menumpuk sebelum hujan, lahan tersiram, jemuran diangkat, genangan naik lalu surut, sungai keruh dan meluap |
| Lalu lintas | Kendaraan berhenti untuk pemain, membunyikan klakson, mengalah di zebra; palang menutup sebelum kereta lewat; angkot |
| Minigame | Ketujuhnya selesai dan bisa mendapat skor tinggi atau menang |
| Simpanan | Tiga slot, otomatis, lanjutkan setelah halaman dimuat ulang, kode simpanan salin dan muat, kode rusak ditolak |
| Aset | Tidak ada gambar yang hilang di semua zona dan musim |

## Bug yang ditemukan dan dibetulkan
1. Bangunan besar hanya bisa ditaruh bila pemain menghadap ke atas.
2. Pada gim "tahan spasi", tekanannya bisa menutup jendela gim.
3. Layar hasil minigame langsung tertutup kalau tombol masih ditekan.
4. Kotak jam menutupi kotak misi di ponsel tegak.
5. Rumput 3D menghitam saat dicerminkan; tepi sungai bergurat karena arus.

## Kinerja
- Logika permainan sekitar 0,1 ms per langkah di mesin uji.
- 24 sampai 72 panggilan gambar per bingkai, paling banyak sekitar 53 ribu segitiga (mutu tinggi).
- Resolusi turun sendiri bila di bawah 38 bingkai per detik; bila masih berat, mutu turun satu tingkat.
- Unduhan awal sekitar 12 MB; musik dan efek suara dimuat saat dibutuhkan.

## Belum ada
- Menikah, anak, dan alur cerita panjang setelah misi ke-14.
- Kendaraan arah utara-selatan, naik kereta, dan naik kendaraan sendiri.
- Memindahkan bangunan besar yang sudah berdiri.
- Multipemain. GitHub Pages hanya menyajikan berkas statis, jadi simpanan juga hanya ada di peramban masing-masing.
- Terjemahan selain bahasa Indonesia.
