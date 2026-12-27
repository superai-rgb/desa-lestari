# Laporan aset

Sumber: `sumber/assets_nusantara.json` (23.7 MB, 1824 entri). Path asli tetap menjadi kunci di `public/atlas/index.json`; pemetaannya path → [x, y, lebar, tinggi] di atlas 2x.

- Gambar: 1690, dipakai permainan: 1310, belum dipakai: 380, gagal dimuat: 0.
- Gambar yang isinya identik: 181 kelompok (211 salinan). Dibiarkan karena namanya berbeda peran, misalnya bingkai diam pada animasi.
- Suara: 28 efek, 4 musik, 2 suasana, 1 sampel gong. 88 sampel gamelan lain ada di paket aset, tidak ikut build. Klakson, bel palang, dan deru kereta dibuat langsung dengan Web Audio.
- Tekstur rumput, tanah, pasir, aspal, cor, paving, dan rumpun rumput dilukis kode saat permainan dibuka (`src/renderer/lukisan.ts`).

Angka "dipakai" berasal dari penelusuran otomatis semua zona, musim, dan menu, ditambah pola nama bingkai animasi yang dipanggil kode.

| Kategori | Jumlah | Belum dipakai |
|---|---|---|
| alat | 24 | 0 |
| bangunan | 23 | 0 |
| barang | 54 | 0 |
| benih | 15 | 0 |
| buah | 10 | 0 |
| hasil | 16 | 0 |
| hewan | 242 | 0 |
| ikan | 7 | 0 |
| karakter | 730 | 87 |
| kendaraan | 22 | 0 |
| makanan | 27 | 0 |
| pohon | 36 | 0 |
| potret | 174 | 145 |
| properti | 50 | 1 |
| tanaman | 75 | 0 |
| ubin | 138 | 116 |
| ui | 47 | 31 |

Yang belum dipakai sebagian besar ekspresi potret (marah, sedih, kaget, malu), ubin tepi lama yang digantikan shader, dan pose tambahan kedua tokoh utama.

## Ukuran berkas unduhan

| Berkas | KB |
|---|---|
| atlas/karakter.png | 5271 |
| atlas/potret.png | 3439 |
| atlas/alam.png | 1960 |
| atlas/hewan.png | 1664 |
| atlas/bangunan.png | 1577 |
| audio/musik/malam_purnama.wav | 1252 |
| atlas/ikon.png | 887 |
| audio/musik/pagi_di_sawah.wav | 861 |
| atlas/ubin.png | 781 |
| assets/index-DvI6KvOH.js | 743 |
| audio/musik/pasar_desa.wav | 738 |
| audio/musik/pesta_panen.wav | 626 |
| audio/suasana/malam_jangkrik.wav | 344 |
| audio/suasana/hujan.wav | 333 |
| audio/instrumen/gong_ageng.wav | 193 |
| audio/efek/gong_pagi.wav | 193 |

Kontak semua aset: `docs/katalog_aset.jpg`.

## Daftar yang belum dipakai

- `karakter/ayu/senang.png`
- `karakter/ayu/tidur.png`
- `karakter/basri/senang.png`
- `karakter/basri/tidur.png`
- `karakter/bayu/angkat_atas_0.png`
- `karakter/bayu/angkat_atas_1.png`
- `karakter/bayu/angkat_atas_2.png`
- `karakter/bayu/angkat_atas_3.png`
- `karakter/bayu/angkat_bawah_0.png`
- `karakter/bayu/angkat_bawah_1.png`
- `karakter/bayu/angkat_bawah_2.png`
- `karakter/bayu/angkat_bawah_3.png`
- `karakter/bayu/angkat_kanan_0.png`
- `karakter/bayu/angkat_kanan_1.png`
- `karakter/bayu/angkat_kanan_2.png`
- `karakter/bayu/angkat_kanan_3.png`
- `karakter/bayu/angkat_kiri_0.png`
- `karakter/bayu/angkat_kiri_1.png`
- `karakter/bayu/angkat_kiri_2.png`
- `karakter/bayu/angkat_kiri_3.png`
- `karakter/bayu/tidur.png`
- `karakter/brondol/senang.png`
- `karakter/brondol/tidur.png`
- `karakter/broto/senang.png`
- `karakter/broto/tidur.png`
- `karakter/dul/senang.png`
- `karakter/dul/tidur.png`
- `karakter/euis/senang.png`
- `karakter/euis/tidur.png`
- `karakter/girah/senang.png`
- `karakter/girah/tidur.png`
- `karakter/kabar/senang.png`
- `karakter/kabar/tidur.png`
- `karakter/kadar/senang.png`
- `karakter/kadar/tidur.png`
- `karakter/kasdi/senang.png`
- `karakter/kasdi/tidur.png`
- `karakter/komang/senang.png`
- `karakter/komang/tidur.png`
- `karakter/lina/senang.png`
- `karakter/lina/tidur.png`
- `karakter/lurah/senang.png`
- `karakter/lurah/tidur.png`
- `karakter/mamat/senang.png`
- `karakter/mamat/tidur.png`
- `karakter/nurul/senang.png`
- `karakter/nurul/tidur.png`
- `karakter/ratmi/senang.png`
- `karakter/ratmi/tidur.png`
- `karakter/rizal/senang.png`
- `karakter/rizal/tidur.png`
- `karakter/samin/senang.png`
- `karakter/samin/tidur.png`
- `karakter/sekar/angkat_atas_0.png`
- `karakter/sekar/angkat_atas_1.png`
- `karakter/sekar/angkat_atas_2.png`
- `karakter/sekar/angkat_atas_3.png`
- `karakter/sekar/angkat_bawah_0.png`
- `karakter/sekar/angkat_bawah_1.png`
- `karakter/sekar/angkat_bawah_2.png`
- `karakter/sekar/angkat_bawah_3.png`
- `karakter/sekar/angkat_kanan_0.png`
- `karakter/sekar/angkat_kanan_1.png`
- `karakter/sekar/angkat_kanan_2.png`
- `karakter/sekar/angkat_kanan_3.png`
- `karakter/sekar/angkat_kiri_0.png`
- `karakter/sekar/angkat_kiri_1.png`
- `karakter/sekar/angkat_kiri_2.png`
- `karakter/sekar/angkat_kiri_3.png`
- `karakter/sekar/tidur.png`
- `karakter/sumi/senang.png`
- `karakter/sumi/tidur.png`
- `karakter/tarjo/senang.png`
- `karakter/tiara/senang.png`
- `karakter/tiara/tidur.png`
- `karakter/togar/senang.png`
- `karakter/togar/tidur.png`
- `karakter/togi/senang.png`
- `karakter/togi/tidur.png`
- `karakter/ujang/senang.png`
- `karakter/ujang/tidur.png`
- `karakter/wayan/senang.png`
- `karakter/wayan/tidur.png`
- `karakter/wiryo/senang.png`
- `karakter/wiryo/tidur.png`
- `karakter/yance/senang.png`
- `karakter/yance/tidur.png`
- `properti/palang_tutup.png`
- `ubin/rumput/hujan_besar.png`
- `ubin/rumput/kemarau_besar.png`
- `ubin/rumput/pancaroba_besar.png`
- `ubin/rumput/panen_besar.png`
- `ubin/air/laut_0.png`
- `ubin/air/laut_1.png`
- `ubin/air/laut_2.png`
- `ubin/air/laut_3.png`
- `ubin/air/sawah_0.png`
- `ubin/air/sawah_1.png`
- `ubin/air/sawah_2.png`
- `ubin/air/sawah_3.png`
- `ubin/air/sungai_0.png`
- `ubin/air/sungai_1.png`
- `ubin/air/sungai_2.png`
- `ubin/air/sungai_3.png`
- `ubin/atap/genteng.png`
- `ubin/atap/genteng_tua.png`
- `ubin/atap/ijuk.png`
- `ubin/atap/rumbia.png`
- `ubin/atap/seng.png`
- `ubin/auto_cangkul/00.png`
- `ubin/auto_cangkul/01.png`
- `ubin/auto_cangkul/02.png`
- `ubin/auto_cangkul/03.png`
- `ubin/auto_cangkul/04.png`
- `ubin/auto_cangkul/05.png`
- `ubin/auto_cangkul/06.png`
- `ubin/auto_cangkul/07.png`
- `ubin/auto_cangkul/08.png`
- `ubin/auto_cangkul/09.png`
- `ubin/auto_cangkul/10.png`
- `ubin/auto_cangkul/11.png`
- `ubin/auto_cangkul/12.png`
- `ubin/auto_cangkul/13.png`
- `ubin/auto_cangkul/14.png`
- `ubin/auto_cangkul/15.png`
- `ubin/auto_cangkul_basah/00.png`
- `ubin/auto_cangkul_basah/01.png`
- `ubin/auto_cangkul_basah/02.png`
- `ubin/auto_cangkul_basah/03.png`
- `ubin/auto_cangkul_basah/04.png`
- `ubin/auto_cangkul_basah/05.png`
- `ubin/auto_cangkul_basah/06.png`
- `ubin/auto_cangkul_basah/07.png`
- `ubin/auto_cangkul_basah/08.png`
- `ubin/auto_cangkul_basah/09.png`
- `ubin/auto_cangkul_basah/10.png`
- `ubin/auto_cangkul_basah/11.png`
- `ubin/auto_cangkul_basah/12.png`
- `ubin/auto_cangkul_basah/13.png`
- `ubin/auto_cangkul_basah/14.png`
- `ubin/auto_cangkul_basah/15.png`
- `ubin/auto_jalan/00.png`
- `ubin/auto_jalan/01.png`
- `ubin/auto_jalan/02.png`
- `ubin/auto_jalan/03.png`
- `ubin/auto_jalan/04.png`
- `ubin/auto_jalan/05.png`
- `ubin/auto_jalan/06.png`
- `ubin/auto_jalan/07.png`
- `ubin/auto_jalan/08.png`
- `ubin/auto_jalan/09.png`
- `ubin/auto_jalan/10.png`
- `ubin/auto_jalan/11.png`
- `ubin/auto_jalan/12.png`
- `ubin/auto_jalan/13.png`
- `ubin/auto_jalan/14.png`
- `ubin/auto_sawah/00.png`
- `ubin/auto_sawah/01.png`
- `ubin/auto_sawah/02.png`
- `ubin/auto_sawah/03.png`
- `ubin/auto_sawah/04.png`
- `ubin/auto_sawah/05.png`
- `ubin/auto_sawah/06.png`
- `ubin/auto_sawah/07.png`
- `ubin/auto_sawah/08.png`
- `ubin/auto_sawah/09.png`
- `ubin/auto_sawah/10.png`
- `ubin/auto_sawah/11.png`
- `ubin/auto_sawah/12.png`
- `ubin/auto_sawah/13.png`
- `ubin/auto_sawah/14.png`
- `ubin/auto_sawah/15.png`
- `ubin/auto_sungai/00.png`
- `ubin/auto_sungai/01.png`
- `ubin/auto_sungai/02.png`
- `ubin/auto_sungai/03.png`
- `ubin/auto_sungai/04.png`
- `ubin/auto_sungai/05.png`
- `ubin/auto_sungai/06.png`
- `ubin/auto_sungai/07.png`
- `ubin/auto_sungai/08.png`
- `ubin/auto_sungai/09.png`
- `ubin/auto_sungai/10.png`
- `ubin/auto_sungai/11.png`
- `ubin/auto_sungai/12.png`
- `ubin/auto_sungai/13.png`
- `ubin/auto_sungai/14.png`
- `ubin/auto_sungai/15.png`
- `ubin/kain/asmat.png`
- `ubin/kain/kawung.png`
- `ubin/kain/megamendung.png`
- `ubin/kain/parang.png`
- `ubin/kain/poleng.png`
- `ubin/kain/songket.png`
- `ubin/kain/truntum.png`
- `ubin/kain/ulos.png`
- `ubin/lantai/bambu.png`
- `ubin/rumput/hujan_2.png`
- `ubin/rumput/kemarau_2.png`
- `ubin/rumput/pancaroba_2.png`
- `ubin/rumput/panen_2.png`
- `ubin/tanah/cangkul.png`
- `ubin/tanah/cangkul_basah.png`
- `ubin/tanah/jalan.png`
- `potret/ayu/1_senang.png`
- `potret/ayu/2_marah.png`
- `potret/ayu/3_sedih.png`
- `potret/ayu/4_kaget.png`
- `potret/ayu/5_malu.png`
- `potret/basri/1_senang.png`
- `potret/basri/2_marah.png`
- `potret/basri/3_sedih.png`
- `potret/basri/4_kaget.png`
- `potret/basri/5_malu.png`
- `potret/bayu/1_senang.png`
- `potret/bayu/2_marah.png`
- `potret/bayu/3_sedih.png`
- `potret/bayu/4_kaget.png`
- `potret/bayu/5_malu.png`
- `potret/brondol/1_senang.png`
- `potret/brondol/2_marah.png`
- `potret/brondol/3_sedih.png`
- `potret/brondol/4_kaget.png`
- `potret/brondol/5_malu.png`
- `potret/broto/1_senang.png`
- `potret/broto/2_marah.png`
- `potret/broto/3_sedih.png`
- `potret/broto/4_kaget.png`
- `potret/broto/5_malu.png`
- `potret/dul/1_senang.png`
- `potret/dul/2_marah.png`
- `potret/dul/3_sedih.png`
- `potret/dul/4_kaget.png`
- `potret/dul/5_malu.png`
- `potret/euis/1_senang.png`
- `potret/euis/2_marah.png`
- `potret/euis/3_sedih.png`
- `potret/euis/4_kaget.png`
- `potret/euis/5_malu.png`
- `potret/girah/1_senang.png`
- `potret/girah/2_marah.png`
- `potret/girah/3_sedih.png`
- `potret/girah/4_kaget.png`
- `potret/girah/5_malu.png`
- `potret/kabar/1_senang.png`
- `potret/kabar/2_marah.png`
- `potret/kabar/3_sedih.png`
- `potret/kabar/4_kaget.png`
- `potret/kabar/5_malu.png`
- `potret/kadar/1_senang.png`
- `potret/kadar/2_marah.png`
- `potret/kadar/3_sedih.png`
- `potret/kadar/4_kaget.png`
- `potret/kadar/5_malu.png`
- `potret/kasdi/1_senang.png`
- `potret/kasdi/2_marah.png`
- `potret/kasdi/3_sedih.png`
- `potret/kasdi/4_kaget.png`
- `potret/kasdi/5_malu.png`
- `potret/komang/1_senang.png`
- `potret/komang/2_marah.png`
- `potret/komang/3_sedih.png`
- `potret/komang/4_kaget.png`
- `potret/komang/5_malu.png`
- `potret/lina/1_senang.png`
- `potret/lina/2_marah.png`
- `potret/lina/3_sedih.png`
- `potret/lina/4_kaget.png`
- `potret/lina/5_malu.png`
- `potret/lurah/1_senang.png`
- `potret/lurah/2_marah.png`
- `potret/lurah/3_sedih.png`
- `potret/lurah/4_kaget.png`
- `potret/lurah/5_malu.png`
- `potret/mamat/1_senang.png`
- `potret/mamat/2_marah.png`
- `potret/mamat/3_sedih.png`
- `potret/mamat/4_kaget.png`
- `potret/mamat/5_malu.png`
- `potret/nurul/1_senang.png`
- `potret/nurul/2_marah.png`
- `potret/nurul/3_sedih.png`
- `potret/nurul/4_kaget.png`
- `potret/nurul/5_malu.png`
- `potret/ratmi/1_senang.png`
- `potret/ratmi/2_marah.png`
- `potret/ratmi/3_sedih.png`
- `potret/ratmi/4_kaget.png`
- `potret/ratmi/5_malu.png`
- `potret/rizal/1_senang.png`
- `potret/rizal/2_marah.png`
- `potret/rizal/3_sedih.png`
- `potret/rizal/4_kaget.png`
- `potret/rizal/5_malu.png`
- `potret/samin/1_senang.png`
- `potret/samin/2_marah.png`
- `potret/samin/3_sedih.png`
- `potret/samin/4_kaget.png`
- `potret/samin/5_malu.png`
- `potret/sekar/1_senang.png`
- `potret/sekar/2_marah.png`
- `potret/sekar/3_sedih.png`
- `potret/sekar/4_kaget.png`
- `potret/sekar/5_malu.png`
- `potret/sumi/1_senang.png`
- `potret/sumi/2_marah.png`
- `potret/sumi/3_sedih.png`
- `potret/sumi/4_kaget.png`
- `potret/sumi/5_malu.png`
- `potret/tarjo/1_senang.png`
- `potret/tarjo/2_marah.png`
- `potret/tarjo/3_sedih.png`
- `potret/tarjo/4_kaget.png`
- `potret/tarjo/5_malu.png`
- `potret/tiara/1_senang.png`
- `potret/tiara/2_marah.png`
- `potret/tiara/3_sedih.png`
- `potret/tiara/4_kaget.png`
- `potret/tiara/5_malu.png`
- `potret/togar/1_senang.png`
- `potret/togar/2_marah.png`
- `potret/togar/3_sedih.png`
- `potret/togar/4_kaget.png`
- `potret/togar/5_malu.png`
- `potret/togi/1_senang.png`
- `potret/togi/2_marah.png`
- `potret/togi/3_sedih.png`
- `potret/togi/4_kaget.png`
- `potret/togi/5_malu.png`
- `potret/ujang/1_senang.png`
- `potret/ujang/2_marah.png`
- `potret/ujang/3_sedih.png`
- `potret/ujang/4_kaget.png`
- `potret/ujang/5_malu.png`
- `potret/wayan/1_senang.png`
- `potret/wayan/2_marah.png`
- `potret/wayan/3_sedih.png`
- `potret/wayan/4_kaget.png`
- `potret/wayan/5_malu.png`
- `potret/wiryo/1_senang.png`
- `potret/wiryo/2_marah.png`
- `potret/wiryo/3_sedih.png`
- `potret/wiryo/4_kaget.png`
- `potret/wiryo/5_malu.png`
- `potret/yance/1_senang.png`
- `potret/yance/2_marah.png`
- `potret/yance/3_sedih.png`
- `potret/yance/4_kaget.png`
- `potret/yance/5_malu.png`
- `ui/bingkai_potret_kawung.png`
- `ui/bingkai_potret_parang.png`
- `ui/bingkai_potret_songket.png`
- `ui/dialog_parang.png`
- `ui/dialog_songket.png`
- `ui/slot_biasa.png`
- `ui/slot_pilih.png`
- `ui/emosi/diam.png`
- `ui/emosi/kantuk.png`
- `ui/emosi/marah.png`
- `ui/emosi/nyanyi.png`
- `ui/emosi/suka.png`
- `ui/emosi/tanya.png`
- `ui/tombol_mati.png`
- `ui/tombol_sorot.png`
- `ui/tombol_tekan.png`
- `ui/ikon/cuaca_angin.png`
- `ui/ikon/hati_0.png`
- `ui/ikon/hati_1.png`
- `ui/ikon/hati_2.png`
- `ui/ikon/hati_3.png`
- `ui/ikon/hati_4.png`
- `ui/ikon/hati_5.png`
- `ui/ikon/jam.png`
- `ui/ikon/malam.png`
- `ui/bilah_kosong.png`
- `ui/kursor.png`
- `ui/lanjut.png`
- `ui/bilah_isi_air.png`
- `ui/bilah_isi_lelah.png`
- `ui/bilah_isi_tenaga.png`
