import { defineConfig } from 'vite';
// './' membuat semua path relatif, jadi game jalan di https://NAMA.github.io/NAMA-REPO/ tanpa perlu diubah.
// Kalau perlu path tetap, isi BASE_PATH saat build, misalnya BASE_PATH=/desa-lestari/ npm run build
export default defineConfig({ base: process.env.BASE_PATH || './', build: { target: 'es2022', chunkSizeWarningLimit: 900 } });
