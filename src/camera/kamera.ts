import * as THREE from 'three';
import { KAMERA, PITCH } from '../config/konfig';
import { batas } from '../core/util';

export class Kamera {
  cam = new THREE.PerspectiveCamera(KAMERA.fov, 16 / 9, 1, 120);
  fokus = new THREE.Vector3(); yaw = 0; private yawTuju = 0;
  zoom = 1; private jarak = KAMERA.preset.jelajah; preset: keyof typeof KAMERA.preset = 'jelajah';
  private lebar = 0; private tinggi = 0;
  batasPeta(w: number, h: number, preset: keyof typeof KAMERA.preset) { this.lebar = w; this.tinggi = h; this.preset = preset; }
  ukuran(w: number, h: number) { this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  putar(d: number) { const m = (KAMERA.yawMaks * Math.PI) / 180; this.yawTuju = batas(this.yawTuju + d, -m, m); }
  /** Saat mengobrol kamera mendekat ke antara pemain dan warga; saat berjalan ia melirik ke depan. */
  bidik: { x: number; y: number } | null = null; lirik = { x: 0, y: 0 }; private dekat = 1; private lx = 0; private ly = 0;
  aturZoom(d: number) { this.zoom = batas(this.zoom * d, 0.65, 1.5); }
  private tuju() {
    let j = KAMERA.preset[this.preset] / this.zoom / this.dekat;
    if (this.cam.aspect < 1) j *= this.preset === 'dalam' ? 1.5 : 1.22; // ponsel tegak: mundur sedikit supaya pandangan kiri-kanan cukup
    return batas(j, this.preset === 'dalam' ? 7.5 : KAMERA.zoomMin, KAMERA.zoomMaks);
  }
  perbarui(dt: number, x: number, z: number, langsung = false) {
    const f = langsung ? 1 : 1 - Math.exp(-KAMERA.redam * dt), g = langsung ? 1 : 1 - Math.exp(-2.2 * dt); this.dekat += ((this.bidik ? 1.32 : 1) - this.dekat) * g; this.lx += (this.lirik.x - this.lx) * g; this.ly += (this.lirik.y - this.ly) * g; if (this.bidik) { x = (x + this.bidik.x) / 2; z = (z + this.bidik.y) / 2 + 1.1; } else { x += this.lx; z += this.ly; }
    this.jarak += (this.tuju() - this.jarak) * f; this.yaw += (this.yawTuju - this.yaw) * f;
    const t = Math.tan((KAMERA.fov * Math.PI) / 360) * this.jarak, hx = t * this.cam.aspect - 2.5, hz = t / Math.sin(PITCH) - 3;
    const jepit = (v: number, h: number, n: number) => (n <= h * 2 ? n / 2 : batas(v, h, n - h));
    this.fokus.x += (jepit(x, hx, this.lebar) - this.fokus.x) * f; this.fokus.z += (jepit(z + KAMERA.geserZ, hz, this.tinggi) - this.fokus.z) * f;
    const c = Math.cos(PITCH) * this.jarak;
    this.cam.position.set(this.fokus.x + Math.sin(this.yaw) * c, Math.sin(PITCH) * this.jarak, this.fokus.z + Math.cos(this.yaw) * c); this.cam.lookAt(this.fokus);
  }
}
