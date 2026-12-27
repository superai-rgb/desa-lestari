// Semua angka yang sering disetel ada di sini.
export const KAMERA = {
  fov: 40, pitch: 36, redam: 5.5, geserZ: -1.3, yawMaks: 18,
  zoomMin: 12, zoomMaks: 30,
  preset: { kebun: 18.5, jelajah: 19.5, dalam: 12, ponselTegak: 25 },
};
export const PITCH = (KAMERA.pitch * Math.PI) / 180;
/** Sprite berdiri tegak di dunia 3D, jadi tingginya diperpanjang agar proporsinya tampak sama dari kamera miring. */
export const TEGAK = 1 / Math.cos(PITCH);
export const PX = 32; // piksel per petak pada gambar asli

export const GERAK = { jalan: 4.3, lari: 6.8, radius: 0.27, jangkauan: 1.35 };

/** rumput = rumpun per petak, contoh = sampel MSAA, bloom = tingkat pendar, udara = jumlah serbuk/kunang-kunang/daun. */
export type Mutu = { dpr: number; bayang: number; lampu: number; hujan: number; goyang: boolean; rumput: number; contoh: number; bloom: number; miring: number; udara: number; pantul: boolean };
export const KUALITAS: Record<string, Mutu> = {
  rendah: { dpr: 1, bayang: 0, lampu: 0, hujan: 250, goyang: false, rumput: 0, contoh: 0, bloom: 0, miring: 0, udara: 40, pantul: false },
  sedang: { dpr: 1.25, bayang: 1024, lampu: 2, hujan: 500, goyang: true, rumput: 2, contoh: 4, bloom: 3, miring: 0.7, udara: 130, pantul: true },
  tinggi: { dpr: 2, bayang: 2048, lampu: 4, hujan: 900, goyang: true, rumput: 5, contoh: 4, bloom: 4, miring: 1, udara: 260, pantul: true },
};

export const TOMBOL_AWAL: Record<string, string[]> = {
  atas: ['KeyW', 'ArrowUp'], bawah: ['KeyS', 'ArrowDown'], kiri: ['KeyA', 'ArrowLeft'], kanan: ['KeyD', 'ArrowRight'],
  aksi: ['KeyE', 'Space', 'Enter'], lari: ['ShiftLeft', 'ShiftRight'], menu: ['Tab', 'KeyI'], batal: ['Escape'],
  alatMundur: ['KeyQ'], alatMaju: ['KeyR'], peta: ['KeyM'], dekat: ['Equal', 'NumpadAdd'], jauh: ['Minus', 'NumpadSubtract'],
};
/** Tombol gamepad standar (Xbox / PlayStation). */
export const GAMEPAD: Record<string, number> = { aksi: 0, batal: 1, lari: 2, peta: 8, menu: 9, alatMundur: 4, alatMaju: 5, atas: 12, bawah: 13, kiri: 14, kanan: 15 };
