import * as THREE from 'three';
import type { Aset } from '../assets/aset';
import { hidupkan, uDunia, PETA } from './bahan';
import { Datar } from './billboard';
import { lukis, ubinUlang, rumpun } from './lukisan';
import { TEGAK, type Mutu } from '../config/konfig';

const PAD = 24;
export type SumberTanah = { w: number; h: number; dalam: boolean; lantai?: string; musim: string; r: (x: number, y: number) => number; g: (x: number, y: number) => number; b: (x: number, y: number) => number; muka: (x: number, y: number) => number; lahan: () => { x: number; y: number; p: string; sawah: boolean }[]; larang: (x: number, y: number) => boolean };

/** Tanah satu zona: satu bidang dengan shader yang mencampur rumput, jalan, pasir, dan tepi air, ditambah rumpun rumput 3D di sekitar kamera. */
export class Tanah {
  grup = new THREE.Group(); private peta: Uint8Array; private W: number; private H: number; private tex: THREE.DataTexture; private peta2: Uint8Array; private tex2: THREE.DataTexture; private lahan?: Datar;
  private rmp?: THREE.InstancedMesh; private rA?: THREE.InstancedBufferAttribute; private pusat = [1e9, 1e9]; private kotorLahan = true;
  private constructor(private aset: Aset, private s: SumberTanah, private k: Mutu) {
    this.W = s.w + PAD * 2; this.H = s.h + PAD * 2; this.peta = new Uint8Array(this.W * this.H * 4); this.tex = new THREE.DataTexture(this.peta, this.W, this.H); this.tex.magFilter = this.tex.minFilter = THREE.LinearFilter;
    this.peta2 = new Uint8Array(this.W * this.H * 4); this.tex2 = new THREE.DataTexture(this.peta2, this.W, this.H); this.tex2.magFilter = this.tex2.minFilter = THREE.LinearFilter; uDunia.uPeta2.value = this.tex2;
    if (!s.dalam) this.hitung(); uDunia.uPeta.value = this.tex; uDunia.uPad.value = PAD; uDunia.uUkuranPeta.value.set(this.W, this.H);
  }
  static async buat(aset: Aset, s: SumberTanah, k: Mutu, texUbin: [THREE.Texture, number, number]) {
    const t = new Tanah(aset, s, k), bay = k.bayang > 0;
    if (s.dalam) {
      const x: any = await ubinUlang(aset, s.lantai!), g = new THREE.PlaneGeometry(s.w, s.h).rotateX(-Math.PI / 2).translate(s.w / 2, 0, s.h / 2), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (u.getX(i) * s.w) / x.petak, (u.getY(i) * s.h) / x.petak);
      // cahaya jendela jatuh miring di lantai
      const m = new THREE.Mesh(g, hidupkan(new THREE.MeshLambertMaterial({ map: x }), { kunci: 'lantai' + s.lantai!.includes('lumpur'), fAkhir: s.lantai!.includes('lumpur') ? '' : ` { vec2 q = vW.xz - vec2(${(s.w * 0.5).toFixed(1)}, 2.2); q.x -= q.y*.55; float a = 0.; for (int i=0;i<2;i++){ vec2 c = vec2(i==0 ? -2.4 : 2.0, .9); vec2 d = abs(q-c) - vec2(.62,1.); float j = (1.-smoothstep(-.12,.1,max(d.x,d.y))); j *= .35 + .65*smoothstep(.03,.07,abs(q.x-c.x))*smoothstep(.03,.07,abs(q.y-c.y)); a += j; } outgoingLight += diffuseColor.rgb * uSurya * uSiang * a * .85; outgoingLight *= .82 + .18*smoothstep(0.,1.2,vW.z); }` }));
      m.receiveShadow = bay; t.grup.add(m); return t;
    }
    const [rumput, jalan, pasir, aspal, cor, paving] = await Promise.all(['rumput_' + s.musim, 'jalan', 'pasir', 'aspal', 'cor', 'paving'].map((n) => lukis(aset, n)));
    const g = new THREE.PlaneGeometry(s.w + PAD * 2, s.h + PAD * 2).rotateX(-Math.PI / 2).translate(s.w / 2, 0, s.h / 2);
    const m = new THREE.Mesh(g, hidupkan(new THREE.MeshLambertMaterial(), { kunci: 'tanah', uniforms: { uRumput: { value: rumput }, uJalan: { value: jalan }, uPasir: { value: pasir }, uAspal: { value: aspal }, uCor: { value: cor }, uPaving: { value: paving } }, fPar: PETA + 'uniform sampler2D uRumput,uJalan,uPasir,uAspal,uCor,uPaving; float gAir,gJalan,gKeras;',
      fWarna: ` { vec2 p = vW.xz; vec4 t = petaTanah(p); float n = fb(p*.13); float halus = (ns(p*8.)-.5)*.14;
 vec3 r = mix(texture2D(uRumput,p/8.).rgb, texture2D(uRumput,(p.yx*vec2(-.77,.77)+3.1)/8.).rgb, smoothstep(.38,.62,n)) * ronaRumput(p);
 vec3 s = mix(texture2D(uPasir,p/8.).rgb, texture2D(uPasir,(p.yx*.71+2.)/8.).rgb, smoothstep(.4,.6,n)) * (.9+.2*n);
 vec3 j = mix(texture2D(uJalan,p/8.).rgb, texture2D(uJalan,(p.yx*.81+5.)/8.).rgb, smoothstep(.35,.65,n)) * (.84+.32*fb(p*.35+4.));
 float ps = smoothstep(.42,.58,t.g+halus); vec3 w = mix(r, s, ps);
 float e = t.r + halus; gJalan = smoothstep(.45,.53,e); w *= 1. - .34*smoothstep(.3,.47,e)*(1.-gJalan)*(1.-ps*.6); j *= .8 + .2*smoothstep(.5,.72,e); w = mix(w, j, gJalan);
 gAir = t.b; float tepi = smoothstep(.16,.4,t.b+halus); w = mix(w, s*mix(vec3(.72,.62,.5), vec3(.82,.78,.72), ps), tepi*.9); w *= 1. - .35*smoothstep(.3,.5,t.b);
 w *= 1. - uBasah*(.2 + .16*gJalan);
 vec4 k = petaJalan(p); float lebar = .035; float ka = smoothstep(.5-lebar,.5+lebar,k.r), kc = smoothstep(.5-lebar,.5+lebar,k.g), kp = smoothstep(.5-lebar,.5+lebar,k.b), kk = smoothstep(.42,.58,k.a+halus); float keras = max(max(ka,kc),max(kp,kk));
 vec3 kr = texture2D(uJalan,p/5.).rgb*vec3(.62,.66,.74)*(.8+.5*ns(p*9.)); w = mix(w, kr, kk);
 vec3 pv = texture2D(uPaving,p/8.).rgb*(.9+.2*n); w = mix(w, pv, kp); vec3 cr = texture2D(uCor,p/8.).rgb*(.88+.22*fb(p*.22+2.)); cr *= 1. - .22*(1.-smoothstep(.5,.66,k.g))*step(k.r+k.b,.2); w = mix(w, cr, kc);
 vec3 as = texture2D(uAspal,p/8.).rgb*(.84+.3*fb(p*.18+6.)); float got = smoothstep(.5,.56,k.r)*(1.-smoothstep(.6,.68,k.r))*step(k.g,.05); as = mix(as, vec3(.05,.055,.06), got*.75); as += got*uHujan*.16*smoothstep(.55,.8,ns(vec2(p.x+p.y,p.x-p.y)*vec2(2.6,.9)-uT*vec2(2.2,0.))); w = mix(w, as, ka);
 w *= 1. - uBasah*.40*max(ka,max(kc*.8,kp*.7)); gKeras = keras; gJalan = max(gJalan, keras); diffuseColor.rgb = w; }`,
      fNormal: ' { vec2 p = vW.xz; float e=.35; float a=fb(p*.8); normal = normalize(normal + mat3(viewMatrix)*vec3(a-fb((p+vec2(e,0.))*.8), 0., a-fb((p+vec2(0.,e))*.8))*1.5*(1.-gKeras)); }',
      fAkhir: ' outgoingLight += uLangit * uBasah * gKeras * (.05 + .10*ns(vW.xz*1.3));' }));
    m.receiveShadow = bay; t.grup.add(m);
    t.lahan = new Datar(...texUbin, 1200); t.grup.add(t.lahan.mesh); t.segarkanLahan(); if (k.rumput) t.siapRumput(bay); return t;
  }
  private hitung() {
    const { W, H, peta: p, s } = this, d = new Float32Array(W * H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const o = (j * W + i) * 4, x = i - PAD, y = j - PAD; p[o] = s.r(x, y) * 255; p[o + 1] = s.g(x, y) * 255; const b = s.b(x, y); p[o + 2] = b * 255; this.isi2(o, x, y); d[j * W + i] = b ? 99 : 0; }
    for (let q = 0; q < 2; q++) for (let n = 0; n < W * H; n++) { const i = q ? W * H - 1 - n : n, x = i % W, y = (i / W) | 0, v = q ? 1 : -1; if (!d[i]) continue; const a = (X: number, Y: number, c: number) => { if (X >= 0 && Y >= 0 && X < W && Y < H) d[i] = Math.min(d[i], d[Y * W + X] + c); }; a(x + v, y, 1); a(x, y + v, 1); a(x + v, y + v, 1.41); a(x - v, y + v, 1.41); }
    for (let i = 0; i < W * H; i++) p[i * 4 + 3] = Math.min(255, (d[i] / 6) * 255); this.tex.needsUpdate = this.tex2.needsUpdate = true;
  }
  private isi2(o: number, x: number, y: number) { const m = this.s.muka(x, y), q = this.peta2; q[o] = m === 2 ? 255 : 0; q[o + 1] = m === 3 ? 255 : 0; q[o + 2] = m === 4 || m === 5 ? 255 : 0; q[o + 3] = m === 6 ? 255 : 0; }
  /** Nilai peta yang dihaluskan di satu titik; k = kanal. */
  private nilai(x: number, y: number, k: number) { const X = x + PAD - 0.5, Y = y + PAD - 0.5, i = Math.floor(X), j = Math.floor(Y), a = X - i, b = Y - j, q = (m: number, n: number) => this.peta[(Math.min(this.H - 1, Math.max(0, n)) * this.W + Math.min(this.W - 1, Math.max(0, m))) * 4 + k] / 255; return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; }
  private keras(x: number, y: number) { for (const [i, j] of [[0, 0], [0.22, 0], [-0.22, 0], [0, 0.22], [0, -0.22]]) { const o = ((Math.floor(y + j) + PAD) * this.W + Math.floor(x + i) + PAD) * 4; if (this.peta2[o] || this.peta2[o + 1] || this.peta2[o + 2] || this.peta2[o + 3]) return true; } return false; }
  private segarkanLahan() { this.kotorLahan = false; const L = this.lahan!; L.mulai(); for (const q of this.s.lahan()) L.tambah(this.aset.kotak(q.p), q.x, q.y, q.sawah); L.selesai(); }
  /** Satu petak berubah (dicangkul, disiram, atau dijadikan jalan). */
  ubah(x: number, y: number) { if (this.s.dalam) return; const o = ((y + PAD) * this.W + x + PAD) * 4; if (o < 0 || o >= this.peta.length) return; const v = this.s.r(x, y) * 255; if (this.peta[o] !== v) { this.peta[o] = v; this.isi2(o, x, y); this.tex.needsUpdate = this.tex2.needsUpdate = true; this.pusat[0] = 1e9; } this.kotorLahan = true; }
  ulang() { this.kotorLahan = true; }

  private siapRumput(bay: boolean) {
    const kap = 46 * 40 * this.k.rumput, b = new THREE.PlaneGeometry(1, 1, 1, 2).translate(0, 0.5, 0), g = new THREE.InstancedBufferGeometry(); g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('uv', b.attributes.uv); const n = b.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0); g.setAttribute('normal', n);
    this.rA = new THREE.InstancedBufferAttribute(new Float32Array(kap * 2), 2); g.setAttribute('iR', this.rA);
    const rata = { hujan: '#4f9a3c', panen: '#7fa23c', kemarau: '#a99a4c', pancaroba: '#8f9c44' }[this.s.musim] ?? '#4f9a3c';
    const m = hidupkan(new THREE.MeshLambertMaterial({ map: rumpun(), alphaTest: 0.42, side: THREE.DoubleSide, alphaToCoverage: true }), { kunci: 'rumpun', uniforms: { uHijau: { value: new THREE.Color(rata) } }, vPar: 'attribute vec2 iR; varying vec2 vL; varying float vB;', vAkhir: '#ifdef USE_MAP\n vMapUv = vec2((iR.x + uv.x)/8., uv.y);\n#endif\n vL = uv; vB = iR.y;',
      vMulai: ` { vec2 d = instanceMatrix[3].xz; float tp = ns(d*.12 - uAngin*vec2(.5,.22)); transformed.x += (sin(uAngin*2.2 + d.x*1.3 + d.y)*.10 + (tp-.35)*.42) * position.y*position.y; vec2 l = d - uPemain.xz; float r = length(l); float dorong = (1.-smoothstep(.15,.85,r)) * position.y; transformed.x += l.x/max(r,.05)*dorong*.75; transformed.y *= 1. - .55*dorong; }`,
      fPar: PETA + 'uniform vec3 uHijau; varying vec2 vL; varying float vB;', fWarna: ` { vec3 c = diffuseColor.rgb; float bunga = smoothstep(.12,.3,max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b))); vec3 h = uHijau * ronaRumput(vW.xz) * (.62 + 1.5*c.g*smoothstep(-.1,1.,vL.y)) * vB; vec3 w = c.r > .8 && c.b < .3 ? (c.g > .8 ? vec3(1.,.86,.3) : vec3(.9,.5,.1)) : c.r > .5 ? vec3(.98,.55,.72) : vec3(1.,.97,.92); diffuseColor.rgb = mix(h, w, bunga); }`,
      fNormal: ' normal = normalize(mat3(viewMatrix)*vec3(0.,1.,.12));', fAkhir: ' outgoingLight += diffuseColor.rgb * uSurya * uSiang * .22 * vL.y*vL.y * (1.-awan);' });
    this.rmp = new THREE.InstancedMesh(g, m, kap); this.rmp.frustumCulled = false; this.rmp.receiveShadow = bay; this.rmp.count = 0; this.grup.add(this.rmp);
  }
  /** Rumpun hanya ada di sekitar kamera; letaknya tetap per petak sehingga tidak meloncat saat berjalan. */
  perbarui(x: number, z: number) {
    if (this.kotorLahan && this.lahan) { this.segarkanLahan(); this.pusat[0] = 1e9; } if (!this.rmp || (Math.abs(x - this.pusat[0]) < 3 && Math.abs(z - this.pusat[1]) < 3)) return; this.pusat = [x, z];
    const a = this.rmp.instanceMatrix.array as Float32Array, u = this.rA!.array as Float32Array, k = this.k.rumput, cx = Math.floor(x), cz = Math.floor(z); let n = 0;
    for (let j = cz - 26; j < cz + 13; j++) for (let i = cx - 23; i < cx + 23; i++) {
      if (i < -PAD || j < -PAD || i >= this.s.w + PAD || j >= this.s.h + PAD || this.s.larang(i, j)) continue; let h = (Math.imul(i, 374761393) ^ Math.imul(j, 668265263)) >>> 0; const r = () => ((h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0) % 10007) / 10007; const rimbun = this.gumpal(i, j), jml = Math.round(k * rimbun * (j < cz - 15 ? 0.5 : 1));
      for (let q = 0; q < jml; q++) { const X = i + r(), Y = j + r(); if (this.nilai(X, Y, 0) > 0.3 || this.nilai(X, Y, 1) > 0.34 || this.nilai(X, Y, 2) > 0.16 || this.keras(X, Y)) continue; const t = r(), s = 0.46 + r() * 0.34, jenis = t < 0.62 ? Math.floor(r() * 3) : t < 0.86 && rimbun > 1 ? 3 + Math.floor(r() * 2) : t > 0.93 ? 5 + Math.floor(r() * 3) : Math.floor(r() * 3), b = n * 16; a.fill(0, b, b + 16); a[b] = r() < 0.5 ? s : -s; a[b + 5] = s * 0.92 * TEGAK; a[b + 10] = 1; a[b + 12] = X; a[b + 14] = Y; a[b + 15] = 1; u[n * 2] = jenis; u[n * 2 + 1] = 0.85 + r() * 0.3; n++; }
    }
    this.rmp.count = n; this.rmp.instanceMatrix.needsUpdate = true; this.rA!.needsUpdate = true;
  }
  private gumpal(x: number, y: number) { const v = Math.sin(x * 0.31 + Math.sin(y * 0.23) * 2) + Math.sin(y * 0.37 + Math.sin(x * 0.19) * 2.3); return Math.max(0.15, Math.min(1.5, 0.75 + v * 0.45)); }
  buang() { this.grup.traverse((o: any) => { o.geometry?.dispose(); o.material?.dispose?.(); }); this.tex.dispose(); this.tex2.dispose(); this.grup.removeFromParent(); }
}
