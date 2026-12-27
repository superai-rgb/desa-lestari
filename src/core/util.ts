export const batas = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const campur = (a: number, b: number, t: number) => a + (b - a) * t;
export const rp = (n: number) => 'Rp' + Math.round(n).toLocaleString('id-ID');
export const pilih = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];
/** Pengacak berbenih, supaya tata letak dunia selalu sama. */
export function acakan(benih: number) {
  let s = benih >>> 0;
  return () => {
    let t = (s = (s + 0x6d2b79f5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
type Isi = Node | string | number | null | undefined | false;
/** Pembuat elemen DOM; semua teks masuk sebagai teks, bukan HTML. */
export function el(tag: string, prop: Record<string, any> = {}, ...isi: Isi[]): HTMLElement {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(prop)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'style') Object.assign(e.style, v);
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k in e && k !== 'list') (e as any)[k] = v;
    else e.setAttribute(k, v);
  }
  for (const x of isi) if (x !== null && x !== undefined && x !== false) e.append(x instanceof Node ? x : String(x));
  return e;
}
