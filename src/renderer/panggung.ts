import * as THREE from 'three';
import { KUALITAS } from '../config/konfig';
import { uDunia } from './bahan';
import { uAir } from './air';
import { Pasca } from './pasca';
import { Udara } from './udara';

// jam, langit, matahari (warna), kuat matahari, langit-tanah (warna), kuat, kabut, berkas cahaya, hangat
const CAHAYA: [number, string, string, number, string, number, number, number, number][] = [
  [0, '#16204a', '#8fa6f2', 0.85, '#5264b8', 1.25, 0.35, 0, 0], [4.4, '#232a5c', '#9aaaf0', 0.7, '#5a68aa', 1.1, 0.75, 0, 0], [5, '#b8869c', '#ffa684', 1.5, '#a094c8', 1.4, 0.8, 0.2, 0.4], [5.7, '#f4b088', '#ff9d62', 2.0, '#a58fb8', 1.25, 0.95, 0.5, 0.8],
  [7, '#f7d9ae', '#ffd190', 3.0, '#bccdf0', 1.35, 0.6, 0.55, 0.45], [9, '#cfe6ea', '#fff0cc', 3.3, '#d0e4ff', 1.45, 0.22, 0.12, 0.1], [12, '#c4e4f2', '#fff8e6', 3.5, '#dcecff', 1.5, 0.12, 0, 0], [15, '#dfe3cf', '#ffedc0', 3.4, '#dce2f0', 1.4, 0.15, 0.1, 0.15],
  [16.7, '#f8cf96', '#ffc880', 3.6, '#d0c8e0', 1.5, 0.3, 0.55, 0.6], [17.8, '#f29a68', '#ffa060', 3.3, '#c0a0c4', 1.5, 0.45, 0.5, 0.95], [18.8, '#5a4682', '#b09cea', 0.95, '#7a72bc', 1.3, 0.4, 0, 0.1], [20, '#1a2450', '#8fa6f2', 0.85, '#5668bc', 1.3, 0.3, 0, 0], [24, '#16204a', '#8fa6f2', 0.85, '#5264b8', 1.25, 0.35, 0, 0],
];
const DAUN: Record<string, string> = { hujan: '#6fa23c', panen: '#c2a53a', kemarau: '#c98a34', pancaroba: '#a8a03e' };
export type Suasana = { jam: number; musim: string; zona: string; pemain: { x: number; y: number }; api: { x: number; z: number; t?: number }[]; langit: { hujan: number; awan: number; basah: number; genang: number; keruh: number; petir: boolean }; jalanKaki: boolean };

export class Panggung {
  scene = new THREE.Scene(); gl: THREE.WebGLRenderer; pasca: Pasca; udara = new Udara();
  mentari = new THREE.DirectionalLight('#fff', 2.5); langit = new THREE.HemisphereLight('#fff', '#8a7a5a', 1.6);
  private hujan: THREE.LineSegments; private hujanN = 0; private lampu: THREE.PointLight[] = []; private w = 1; private h = 1; private skala = 1; private cek = { a: 0, t: 0, n: 0, lambat: 0, cepat: 0 };
  private kilat = 0; private petir = 6; private basah = 0; saatPetir: () => void = () => {}; saatBerat: () => void = () => {};
  gelap = 0; dalam = false; lembap = false;
  constructor(kanvas: HTMLCanvasElement, public mutu: string) {
    this.gl = new THREE.WebGLRenderer({ canvas: kanvas, antialias: false, stencil: false, depth: false, powerPreference: 'high-performance' }); this.gl.autoClear = false; this.gl.info.autoReset = false;
    this.scene.background = null; this.scene.fog = new THREE.Fog('#bfe3f0', 26, 74);
    this.scene.add(this.mentari, this.mentari.target, this.langit, this.udara.grup);
    const s = this.mentari.shadow; s.camera.left = -25; s.camera.right = 25; s.camera.top = 24; s.camera.bottom = -17; s.camera.far = 90; s.bias = -0.0016; s.normalBias = 0.03; s.radius = 3.2; s.intensity = 0.92;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(900 * 6), 3));
    this.hujan = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#dcebfa', transparent: true, opacity: 0.42, depthWrite: false })); this.hujan.frustumCulled = false; this.hujan.visible = false; this.hujan.renderOrder = 9; this.scene.add(this.hujan);
    this.pasca = new Pasca(this.gl, this.k); this.aturMutu(mutu);
  }
  get k() { return KUALITAS[this.mutu]; }
  aturMutu(m: string) {
    this.mutu = m; const k = this.k; this.skala = 1;
    this.gl.shadowMap.enabled = k.bayang > 0; this.gl.shadowMap.type = THREE.PCFShadowMap;
    this.mentari.castShadow = k.bayang > 0; this.mentari.shadow.mapSize.set(k.bayang || 1, k.bayang || 1); this.mentari.shadow.map?.dispose(); (this.mentari.shadow as any).map = null;
    this.lampu.forEach((l) => l.removeFromParent()); this.lampu = [];
    for (let i = 0; i < k.lampu; i++) { const l = new THREE.PointLight('#ff9440', 0, 12, 1.35); this.lampu.push(l); this.scene.add(l); }
    this.udara.atur(k.udara); this.pasca.atur(k); this.ukuran(this.w, this.h);
  }
  ukuran(w: number, h: number) { this.w = w; this.h = h; this.gl.setPixelRatio(Math.min(devicePixelRatio, this.k.dpr) * this.skala); this.gl.setSize(w, h, false); this.pasca.ukuran(); }
  /** Resolusi turun sendiri bila perangkat tersendat, dan naik lagi pelan-pelan. */
  jagaLaju() { const c = this.cek, kini = performance.now(), dt = (kini - c.a) / 1000; c.a = kini; if (dt > 0.5) return; c.t += dt; c.n++; if (c.t < 1.2) return; const f = c.n / c.t; c.t = c.n = 0; if (f < 38) { c.cepat = 0; if (this.skala <= 0.56 && f < 26 && c.lambat > 5 && this.mutu !== 'rendah') { c.lambat = 0; this.saatBerat(); return; } if (++c.lambat >= 2 && this.skala > 0.55) { c.lambat = 0; this.skala = Math.max(0.55, this.skala * 0.85); this.ukuran(this.w, this.h); } } else { c.lambat = 0; if (f > 56 && this.skala < 1 && ++c.cepat > 12) { c.cepat = 0; this.skala = Math.min(1, this.skala * 1.1); this.ukuran(this.w, this.h); } } }

  perbarui(dt: number, cam: THREE.PerspectiveCamera, fokus: THREE.Vector3, s: Suasana) {
    const { jam } = s, L0 = s.langit, U = uDunia, deras = this.dalam ? 0 : L0.hujan, hujan = deras > 0.03, awan = L0.awan; U.uT.value += dt; if (this.k.goyang) U.uAngin.value += dt * (1 + deras * (L0.petir ? 1.4 : 0.7));
    let i = 0; while (CAHAYA[i + 1][0] < jam) i++;
    const a = CAHAYA[i], b = CAHAYA[i + 1], t = (jam - a[0]) / (b[0] - a[0]), C = (n: number) => new THREE.Color(a[n] as string).lerp(new THREE.Color(b[n] as string), t), L = (n: number) => (a[n] as number) + ((b[n] as number) - (a[n] as number)) * t;
    this.basah = this.dalam ? 0 : L0.basah; const mendung = 1 - 0.34 * Math.max(0, awan - 0.12) - 0.28 * deras, siang = Math.max(0, Math.min(1, (L(3) - 0.95) / 1.5));
    const lt = C(1); if (mendung < 1) lt.lerp(new THREE.Color('#8fa0ac').multiplyScalar(0.25 + 0.75 * siang), 1 - mendung); const surya = C(2); if (mendung < 1) surya.lerp(new THREE.Color('#cfd8e2'), (1 - mendung) * 0.8);
    if (this.dalam) { const m = 0.35 + 0.65 * siang; lt.set('#120b09'); this.mentari.intensity = 1.5 * m; this.mentari.color.set('#ffe4bc'); this.langit.color.set('#ffe9d2').lerp(new THREE.Color('#ffb46a'), (1 - siang) * 0.7); this.langit.intensity = 1.35 + 0.35 * siang; }
    else { this.mentari.color.copy(surya); this.mentari.intensity = L(3) * mendung; this.langit.color.copy(C(4)); this.langit.intensity = L(5) * (1 + 0.14 * awan); this.langit.groundColor.set('#7a6a4c').lerp(new THREE.Color('#2c2f55'), 1 - siang); }
    this.gl.setClearColor(lt, 1); (this.scene.fog as THREE.Fog).color.copy(lt); uAir.fogColor.value.copy(lt); this.gelap = this.dalam ? 0 : 1 - siang;
    U.uLangit.value.copy(lt); U.uSurya.value.copy(surya); U.uSiang.value = siang * (this.dalam ? (hujan ? 0.4 : 1) : mendung); U.uMalam.value = this.gelap; U.uBasah.value = this.basah; U.uAwan.value = this.dalam ? 0 : siang * (0.5 - 0.3 * Math.max(0, awan - 0.4)); U.uHujan.value = deras; U.uGenang.value = this.dalam ? 0 : L0.genang; U.uKeruh.value = L0.keruh; U.uKaki.value += ((s.jalanKaki ? 0.5 : 0) - U.uKaki.value) * Math.min(1, dt * 5); this.mentari.shadow.intensity = 0.92 * (1 - 0.8 * Math.max(0, awan - 0.25) / 0.75); U.uKabut.value = this.dalam ? 0 : L(6) * (this.lembap ? 1.25 : 0.85) + deras * 0.45; uAir.uOmbak.value = s.zona === 'pantai' ? 1 : 0;
    // matahari menyusur dari timur ke barat; rendah saat pagi dan sore supaya bayangan memanjang
    const j = Math.max(5.6, Math.min(18.2, jam)), x = (j - 12) / 6.3, tinggi = siang > 0 ? 0.52 + 0.62 * Math.sqrt(Math.max(0, 1 - x * x)) : 0.95, az = siang > 0 ? x * 0.95 : -0.5; if (this.dalam) this.mentari.position.set(fokus.x + 9, 26, fokus.z + 12); else this.mentari.position.set(fokus.x - Math.sin(az) * 34 * Math.cos(tinggi), 34 * Math.sin(tinggi), fokus.z + Math.cos(az) * 34 * Math.cos(tinggi)); this.mentari.target.position.copy(fokus); this.mentari.target.position.z -= 2; U.uArah.value.copy(this.mentari.position).sub(fokus).normalize();
    // sinar yang memantul di air harus datang dari utara agar terlihat dari kamera
    U.uArah.value.z = -Math.abs(U.uArah.value.z) * 0.9; U.uArah.value.normalize();
    const p = new THREE.Vector3(s.pemain.x, 0.75, s.pemain.y); U.uPemain.value.set(s.pemain.x, 0, s.pemain.y); U.uFokus.value.copy(fokus); p.project(cam); const px = this.gl.getPixelRatio(), th = this.h * px; U.uLayar.value.set((p.x * 0.5 + 0.5) * this.w * px, (p.y * 0.5 + 0.5) * th, (cam.projectionMatrix.elements[5] * th) / 2 / Math.max(1, cam.position.distanceTo(U.uPemain.value)), 1);
    const dekat = this.lampu.length ? s.api.map((q) => ({ q, d: (q.x - s.pemain.x) ** 2 + (q.z - s.pemain.y) ** 2 })).sort((m, n) => m.d - n.d) : []; this.lampu.forEach((l, n) => { const q = dekat[n]?.q; const tinggi = (q?.t ?? 0) > 3; l.color.set(tinggi ? '#ffd9a4' : '#ff9440'); U.uLampu.value[n]?.set(q?.x ?? 0, q ? (tinggi ? 4.4 : 1.6) : -99, q?.z ?? 0, q && !this.dalam ? this.gelap : 0); l.intensity = q ? (this.dalam ? 5 + 5 * (1 - siang) : tinggi ? this.gelap * 24 : this.gelap * 15 * (1 - deras)) * (tinggi ? 1 : 1 + 0.09 * Math.sin(U.uT.value * 11 + n * 3) + 0.06 * Math.sin(U.uT.value * 23 + n)) : 0; if (q) l.position.set(q.x, tinggi ? 3.9 : 1.8, q.z + 0.8); });
    this.kilat = Math.max(0, this.kilat - dt * 3.2); if (L0.petir && deras > 0.4 && (this.petir -= dt) < 0) { this.petir = 7 + Math.random() * 13; this.kilat = 1; this.saatPetir(); }
    const g = this.pasca.uk; g.uKilat.value = this.kilat * this.kilat * 0.8; g.uHangat.value = this.dalam ? 0.55 : L(8) * mendung; g.uSinar.value = this.dalam ? 0 : L(7) * Math.max(0, mendung - 0.45) * 1.5 * (this.lembap ? 1.5 : 1); g.uDatang.value = -x * 0.9; g.uVin.value = this.dalam ? 0.72 : 0.36 + 0.24 * this.gelap;
    this.udara.perbarui(dt, th, cam.projectionMatrix.elements[5], { dalam: this.dalam, cerah: mendung * mendung, kupu: !this.dalam && siang > 0.8 && !hujan && s.zona !== 'pantai', daun: DAUN[s.musim] ?? '#6fa23c', fokus, siang: siang > 0.5 && !hujan });
    this.hujan.visible = hujan; (this.hujan.material as THREE.LineBasicMaterial).opacity = 0.22 + 0.26 * deras;
    if (this.hujan.visible) {
      const q = this.hujan.geometry.attributes.position.array as Float32Array, n = this.k.hujan; this.hujan.geometry.setDrawRange(0, Math.ceil(n * Math.min(1, deras * 1.1)) * 2);
      if (this.hujanN !== n) { for (let k = 0; k < n; k++) { q[k * 6 + 1] = Math.random() * 14; q[k * 6] = (Math.random() - 0.5) * 36; q[k * 6 + 2] = (Math.random() - 0.62) * 32; } this.hujanN = n; }
      const angin = L0.petir ? 0.3 : 0.12; for (let k = 0; k < n; k++) { const o = k * 6; q[o + 1] -= dt * 23; q[o] -= dt * 23 * angin; if (q[o + 1] < 0) { q[o + 1] = 12 + Math.random() * 3; q[o] = (Math.random() - 0.42) * 38; q[o + 2] = (Math.random() - 0.62) * 32; } q[o + 3] = q[o] + 0.95 * angin; q[o + 4] = q[o + 1] + 0.95; q[o + 5] = q[o + 2]; }
      this.hujan.position.set(fokus.x, 0, fokus.z); this.hujan.geometry.attributes.position.needsUpdate = true;
    }
  }
  gambar(cam: THREE.Camera) { this.gl.info.reset(); this.pasca.gambar(this.scene, cam); }
}
