/** Simpanan di IndexedDB. Kalau peramban menolaknya, simpanan bertahan selama halaman terbuka. */
const cadangan = new Map<string, any>();
let db: Promise<IDBDatabase | null> | undefined;
const buka = () => (db ??= new Promise((ya) => { try { const r = indexedDB.open('desa-lestari', 1); r.onupgradeneeded = () => r.result.createObjectStore('slot'); r.onsuccess = () => ya(r.result); r.onerror = () => ya(null); } catch { ya(null); } }));
async function jalankan<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T | undefined> {
  const d = await buka(); if (!d) throw new Error('tanpa IndexedDB');
  return new Promise((ya, tidak) => { const r = f(d.transaction('slot', mode).objectStore('slot')); r.onsuccess = () => ya(r.result); r.onerror = () => tidak(r.error); });
}
export const SLOT = ['otomatis', 'slot1', 'slot2', 'slot3'];
export const simpanan = {
  permanen: true,
  async tulis(k: string, v: any) { cadangan.set(k, v); try { await jalankan('readwrite', (s) => s.put(v, k)); } catch { this.permanen = false; } },
  async baca(k: string) { try { return (await jalankan('readonly', (s) => s.get(k))) ?? cadangan.get(k); } catch { return cadangan.get(k); } },
  async hapus(k: string) { cadangan.delete(k); try { await jalankan('readwrite', (s) => s.delete(k)); } catch { /* abaikan */ } },
  async semua() { const o: Record<string, any> = {}; for (const k of SLOT) o[k] = await this.baca(k); return o; },
};
