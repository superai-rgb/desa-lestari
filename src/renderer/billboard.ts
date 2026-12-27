import * as THREE from 'three';
import { TEGAK, PITCH, PX } from '../config/konfig';
import type { Kotak } from '../assets/aset';
import { hidupkan, uDunia, ACAK } from './bahan';

const bentuk = new THREE.PlaneGeometry(1, 1, 1, 4).translate(0, 0.5, 0);
{ const n = bentuk.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 0.75, 0.66); }
const alas = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
const GOYANG = `{ vec2 dasar = instanceMatrix[3].xz; float tiup = .45 + 1.1*ns(dasar*.09 - uAngin*vec2(.35,.18)); transformed.x += (sin(uAngin*1.7 + dasar.x*.7 + dasar.y*.5) + .35*sin(uAngin*4.3 + dasar.x*2.1)*position.y) * igoyang * tiup * position.y * position.y; }`;
const UV = '#ifdef USE_MAP\n vMapUv = iuv.xy + uv * iuv.zw;\n#endif\n vL = uv;';

const matKontak = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uMalam: uDunia.uMalam },
  vertexShader: 'varying vec2 vU; void main(){ vU = uv*2.-1.; float w = min(length(instanceMatrix[0].xyz), 9.); vec3 b = instanceMatrix[3].xyz; vec3 p = vec3(b.x + position.x*w*1.02, .024, b.z + position.z*min(w*.62+.12, 2.6) - .06); if (b.y > .3) p.y = -9.; gl_Position = projectionMatrix*viewMatrix*vec4(p,1.); }',
  fragmentShader: 'varying vec2 vU; uniform float uMalam; void main(){ float r = dot(vU,vU); gl_FragColor = vec4(.04,.05,.09, (.46-.16*uMalam)*pow(max(0.,1.-r),1.5)); }' });

const pantulan = new Set<THREE.Object3D>();
/** Pantulan hanya digambar kalau zona punya air atau jalannya sedang tergenang. */
export const nyalakanPantulan = (v: boolean) => pantulan.forEach((m) => (m.visible = v));
export type OpsiSprite = { bayang?: boolean; pantul?: boolean; kontak?: boolean; bulat?: number; jendela?: boolean; tembus?: boolean };
/** Kumpulan sprite berdiri dari satu atlas, digambar sekaligus (instanced), lengkap dengan bayangan kontak dan pantulan di air. */
export class Billboard {
  mesh: THREE.InstancedMesh; private anak: THREE.InstancedMesh[] = [];
  n = 0;
  private uv: THREE.InstancedBufferAttribute;
  private gy: THREE.InstancedBufferAttribute;
  constructor(tex: THREE.Texture, private W: number, private H: number, private kap: number, o: OpsiSprite = {}) {
    const g = new THREE.InstancedBufferGeometry();
    g.index = bentuk.index; g.setAttribute('position', bentuk.attributes.position); g.setAttribute('normal', bentuk.attributes.normal); g.setAttribute('uv', bentuk.attributes.uv);
    this.uv = new THREE.InstancedBufferAttribute(new Float32Array(kap * 4), 4); this.gy = new THREE.InstancedBufferAttribute(new Float32Array(kap), 1);
    this.uv.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iuv', this.uv); g.setAttribute('igoyang', this.gy);
    const bulat = (o.bulat ?? 0).toFixed(2), vPar = 'attribute vec4 iuv; attribute float igoyang; varying vec2 vL; varying float vDepan;';
    const buat = (cermin: boolean) => hidupkan(new THREE.MeshLambertMaterial({ map: tex, alphaTest: cermin ? 0.3 : 0.5, side: THREE.DoubleSide, alphaToCoverage: !cermin, transparent: cermin, opacity: cermin ? 0.42 : 1, depthTest: !cermin, depthWrite: !cermin }), {
      kunci: `sprite${bulat}${cermin}${o.jendela}${o.tembus}`, vPar,
      vAkhir: UV, vMulai: GOYANG + `\n vDepan = instanceMatrix[3].z - uPemain.z;` + (cermin ? '\n transformed.y *= -.92; transformed.x += sin(uT*2.1 + position.y*17. + instanceMatrix[3].x)*.018;' : ''),
      fPar: 'varying vec2 vL; varying float vDepan;',
      // benda di depan pemain menipis di sekitar pemain, supaya tidak pernah hilang di balik pohon
      fWarna: (o.tembus && !cermin ? `{ vec2 q = (gl_FragCoord.xy - uLayar.xy) * vec2(1., .8) / uLayar.z; float r = (1. - smoothstep(.55, 1.25, length(q))) * smoothstep(.35, .9, vDepan) * .8; if (r > fract(52.9829189*fract(dot(floor(gl_FragCoord.xy), vec2(.06711056,.00583715))))) discard; }` : '')
        + (o.kontak !== false ? ' diffuseColor.rgb *= mix(.68, 1., smoothstep(0., .2, vL.y));' : ''),
      fNormal: o.bulat ? ` normal = normalize(normal + mat3(viewMatrix) * vec3((vL.x-.5)*2.4, (vL.y-.45)*.9, 0.) * ${bulat});` : '',
      fAkhir: ` outgoingLight += diffuseColor.rgb * uSurya * uSiang * (.1 * smoothstep(.45, 1., vL.y)) * (1.-awan);`
        + (o.jendela ? ' { float k = 1. - smoothstep(.05, .13, distance(diffuseColor.rgb / mix(.68, 1., smoothstep(0., .2, vL.y)), vec3(.905,.694,.254))); outgoingLight += k * uMalam * vec3(2.1,1.15,.38); }' : ''),
    });
    this.mesh = new THREE.InstancedMesh(g, buat(false), kap);
    const dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.45, side: THREE.DoubleSide });
    dm.onBeforeCompile = (s) => { s.uniforms.uAngin = uDunia.uAngin; s.vertexShader = `attribute vec4 iuv; attribute float igoyang; varying vec2 vL; uniform float uAngin;\n${ACAK}\n` + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n' + UV).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + GOYANG); };
    this.mesh.customDepthMaterial = dm; this.mesh.castShadow = !!o.bayang;
    const tambah = (geo: THREE.BufferGeometry, m: THREE.Material, urut: number) => { const x = new THREE.InstancedMesh(geo, m, 1); x.instanceMatrix = this.mesh.instanceMatrix; x.renderOrder = urut; x.frustumCulled = false; x.count = 0; this.mesh.add(x); this.anak.push(x); return x; };
    if (o.kontak !== false) tambah(alas, matKontak, 1);
    if (o.pantul) { const m = buat(true); m.stencilWrite = true; m.stencilRef = 1; m.stencilFunc = THREE.EqualStencilFunc; pantulan.add(tambah(g, m, 4)); }
    this.mesh.frustumCulled = false; this.mesh.count = 0;
  }
  mulai() { this.n = 0; }
  /** Taruh sprite dengan alas di (x, z). kosong = piksel kosong di bawah kaki pada gambar asli. */
  tambah(r: Kotak, x: number, z: number, o: { kosong?: number; skala?: number; goyang?: number; y?: number; cermin?: boolean } = {}) {
    if (this.n >= this.kap) return;
    const s = o.skala ?? 1, w = (r.w / PX) * s, h = (r.h / PX) * s * TEGAK, i = this.n++, a = this.mesh.instanceMatrix.array as Float32Array, b = i * 16;
    const maju = (((o.kosong ?? 0) / PX) * s * TEGAK) / Math.tan(PITCH);
    a.fill(0, b, b + 16); a[b] = w; a[b + 5] = h; a[b + 10] = 1; a[b + 12] = x; a[b + 13] = o.y ?? 0; a[b + 14] = z + maju; a[b + 15] = 1;
    const u = this.uv.array as Float32Array, c = i * 4, du = (r.w * 2) / this.W, u0 = r.x / this.W;
    u[c] = o.cermin ? u0 + du : u0; u[c + 1] = 1 - (r.y + r.h * 2) / this.H; u[c + 2] = o.cermin ? -du : du; u[c + 3] = (r.h * 2) / this.H;
    (this.gy.array as Float32Array)[i] = (o.goyang ?? 0) / w;
  }
  selesai() { this.mesh.count = this.n; this.anak.forEach((a) => (a.count = this.n)); this.mesh.instanceMatrix.needsUpdate = true; this.uv.needsUpdate = true; this.gy.needsUpdate = true; }
  buang() { this.anak.forEach((a) => { pantulan.delete(a); if (a.material !== matKontak) (a.material as THREE.Material).dispose(); a.removeFromParent(); }); this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); this.mesh.customDepthMaterial!.dispose(); this.mesh.dispose(); this.mesh.removeFromParent(); }
}

/** Petak datar dari atlas (lahan cangkul, sawah). kilau = genangan sawah memantulkan langit. */
export class Datar {
  mesh: THREE.InstancedMesh; private uv: THREE.InstancedBufferAttribute; n = 0;
  constructor(tex: THREE.Texture, private W: number, private H: number, private kap: number) {
    const g = new THREE.InstancedBufferGeometry(); g.index = alas.index; for (const k of ['position', 'normal', 'uv']) g.setAttribute(k, alas.attributes[k]);
    this.uv = new THREE.InstancedBufferAttribute(new Float32Array(kap * 4), 4); g.setAttribute('iuv', this.uv);
    this.mesh = new THREE.InstancedMesh(g, hidupkan(new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.2 }), { kunci: 'datar', vPar: 'attribute vec4 iuv; varying float vK;', vAkhir: '#ifdef USE_MAP\n vMapUv = iuv.xy + uv * vec2(abs(iuv.z), iuv.w);\n#endif\n vK = iuv.z < 0. ? 1. : 0.;', fPar: 'varying float vK;',
      fAkhir: ' if (vK > .5) { float r = ns(vW.xz*3.2 + uT*.35)*.6 + ns(vW.xz*7.1 - uT*.5)*.4; outgoingLight = mix(outgoingLight, uLangit * (.55+.6*r), .34) + uSurya * uSiang * smoothstep(.74,.86,r) * .5; }' }), kap);
    this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; this.mesh.count = 0;
  }
  mulai() { this.n = 0; }
  tambah(r: Kotak, x: number, z: number, kilau: boolean) { if (this.n >= this.kap) return; const i = this.n++, a = this.mesh.instanceMatrix.array as Float32Array, b = i * 16; a.fill(0, b, b + 16); a[b] = a[b + 5] = a[b + 10] = a[b + 15] = 1; a[b + 12] = x + 0.5; a[b + 13] = 0.012; a[b + 14] = z + 0.5; const du = (r.w * 2) / this.W; (this.uv.array as Float32Array).set([r.x / this.W, 1 - (r.y + r.h * 2) / this.H, kilau ? -du : du, (r.h * 2) / this.H], i * 4); }
  selesai() { this.mesh.count = this.n; this.mesh.instanceMatrix.needsUpdate = true; this.uv.needsUpdate = true; }
  buang() { this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); this.mesh.dispose(); this.mesh.removeFromParent(); }
}
