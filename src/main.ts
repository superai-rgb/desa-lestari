import './ui/gaya.css';
import { Game } from './core/game';
import { el } from './core/util';
import { simpanan, SLOT } from './save/simpan';
import { kapan } from './ui/menu';

const g = new Game(), layar = document.getElementById('judul')!, bar = document.getElementById('muat-bar')!, teks = document.getElementById('muat-teks')!;
(window as any).desaLestari = g; // untuk uji otomatis dan laporan aset: desaLestari.aset.laporan()

/** Bingkai jendela memakai gambar panel asli dari atlas sebagai border-image. */
async function bingkai() {
  const img = await g.aset.gambar('ikon'); for (const [v, p] of [['--panel', 'ui/panel_menu'], ['--dialog', 'ui/dialog_kawung'], ['--kayu', 'ui/tombol_biasa']]) { const r = g.aset.kotak(p), c = document.createElement('canvas'); c.width = r.w * 2; c.height = r.h * 2; c.getContext('2d')!.drawImage(img, r.x, r.y, c.width, c.height, 0, 0, c.width, c.height); document.documentElement.style.setProperty(v, `url(${c.toDataURL()})`); }
}
async function menuJudul() {
  const semua = await simpanan.semua(), terakhir = SLOT.map((k) => semua[k]).filter(Boolean).sort((a, b) => b.kapan - a.kapan)[0]; layar.classList.add('siap');
  const mulai = async (f: () => Promise<any>) => { g.suara.bangun(); g.suara.efek('gong_pagi'); layar.classList.add('pergi'); await f(); layar.hidden = true; };
  const wadah = el('div', { class: 'menu-judul' }); document.getElementById('muat')!.replaceWith(wadah);
  const utama = () => wadah.replaceChildren(...[terakhir ? el('button', { class: 'utama', onclick: () => mulai(() => g.buka(terakhir)) }, 'Lanjutkan', el('small', {}, kapan(terakhir))) : null, el('button', { class: terakhir ? '' : 'utama', onclick: tokoh }, 'Permainan baru'), Object.values(semua).filter(Boolean).length > 1 ? el('button', { onclick: muat }, 'Muat simpanan') : null].filter(Boolean) as HTMLElement[]);
  const muat = () => wadah.replaceChildren(...SLOT.filter((k) => semua[k]).map((k) => el('button', { onclick: () => mulai(() => g.buka(semua[k])) }, k === 'otomatis' ? 'Otomatis' : 'Slot ' + k.slice(4), el('small', {}, kapan(semua[k])))), el('button', { onclick: utama }, 'Kembali'));
  const tokoh = () => { wadah.replaceChildren(el('p', {}, 'Siapa yang pulang kampung?'), el('div', { class: 'pilih-tokoh' }, ...['bayu', 'sekar'].map((t) => el('button', { onclick: () => mulai(async () => { await g.permainanBaru(t); await g.ui.dialog('lurah', 'Pak Darmo', ['Selamat datang! Kebun ini milikmu. Kiri sawit, kanan sawit, tapi tengahnya kosong, menunggu kamu.', 'Pakai kotak alat Oto, tekan aksi di depan petak: mencangkul, menanam, menyiram, dan memanen jalan sendiri.', 'Setelah keluar rumah, jalan ke selatan. Pak Kasdi menunggu di koperasi. Saya permisi, ada pidato. Doakan bursa kampung kuat.'], undefined, '1_senang'); }) }, g.aset.ikon(`potret/${t}/1_senang`, 120), el('b', {}, g.nama(t))))), el('button', { onclick: utama }, 'Kembali')); (wadah.querySelector('.pilih-tokoh button') as HTMLElement).focus(); };
  utama(); (wadah.querySelector('button') as HTMLElement).focus({ preventScroll: true });
}
g.mulai(document.getElementById('kanvas') as HTMLCanvasElement, (p, t) => { bar.style.width = `${Math.round(p * 100)}%`; teks.textContent = t; })
  .then(async () => { await document.fonts?.load('700 20px "Baloo 2"').catch(() => {}); await bingkai(); document.getElementById('logo')!.append(g.aset.ikon('ui/judul', 420)); await g.latarJudul(); await menuJudul(); })
  .catch((e) => { console.error(e); teks.textContent = `Gagal memuat: ${e.message}. Muat ulang halaman, dan pastikan peramban mendukung WebGL2.`; });
