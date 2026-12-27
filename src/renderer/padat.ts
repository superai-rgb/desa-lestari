import * as THREE from 'three';
import type { Aset } from '../assets/aset';
import { hidupkan, PETA } from './bahan';

const BATU = ` { vec2 q = vec2(vW.x + vW.z*.8, vW.y); float a = fb(q*vec2(.55,.9)), b = ns(q*vec2(.35,3.2)+a*2.); diffuseColor.rgb *= mix(vec3(.62,.58,.56), vec3(1.12,1.04,.94), a) * (.78+.35*b); float lumut = smoothstep(.56,.74, fb(q*1.3+11.)+ .09*vW.y); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.16,.30,.08)*(.7+.8*ns(q*7.)), lumut*.8); diffuseColor.rgb *= .5 + .5*smoothstep(0.,1.3,vW.y); }`;
/** Bentuk 3D sungguhan (tebing, dinding, dermaga) dengan tekstur yang berulang tiap petak. */
export class Padat {
  private v: Record<string, { p: number[]; n: number[]; u: number[] }> = {};
  private mesh: THREE.Mesh[] = [];
  private sisi(t: string, a: number[], b: number[], c: number[], d: number[], n: number[], u: number, v: number) {
    const q = (this.v[t] ??= { p: [], n: [], u: [] });
    q.p.push(...a, ...b, ...c, ...a, ...c, ...d); for (let i = 0; i < 6; i++) q.n.push(...n);
    q.u.push(0, 0, u, 0, u, v, 0, 0, u, v, 0, v);
  }
  kotak(x: number, z: number, w: number, d: number, h: number, tSisi: string, tAtas: string, y = 0) {
    const X = x + w, Z = z + d, H = y + h;
    this.sisi(tSisi, [x, y, Z], [X, y, Z], [X, H, Z], [x, H, Z], [0, 0, 1], w, h);
    this.sisi(tSisi, [x, y, z], [x, y, Z], [x, H, Z], [x, H, z], [-1, 0, 0], d, h);
    this.sisi(tSisi, [X, y, Z], [X, y, z], [X, H, z], [X, H, Z], [1, 0, 0], d, h);
    this.sisi(tAtas, [x, H, Z], [X, H, Z], [X, H, z], [x, H, z], [0, 1, 0], w, d);
  }
  async selesai(aset: Aset, scene: THREE.Object3D, bayang: boolean) {
    for (const [t, q] of Object.entries(this.v)) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(q.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(q.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(q.u, 2));
      const m = new THREE.Mesh(g, hidupkan(new THREE.MeshLambertMaterial({ map: await tekstur(aset, t) }), { kunci: 'padat' + (t === 'batu' ? 1 : t.includes('rumput') ? 2 : t[0] === '#' ? 3 : 0), fPar: PETA, fWarna: t === 'batu' ? BATU : t.includes('rumput') ? ' diffuseColor.rgb *= ronaRumput(vW.xz) * (.85+.3*fb(vW.xz*.9));' : t[0] === '#' ? ' diffuseColor.rgb *= .82 + .3*ns(vW.xz*5.+vW.y*3.); diffuseColor.rgb *= 1. - uBasah*.25;' : ' diffuseColor.rgb *= .55 + .45*smoothstep(-.1, 1.5, vW.y);' }));
      m.castShadow = m.receiveShadow = bayang; scene.add(m); this.mesh.push(m);
    }
  }
  buang() { this.mesh.forEach((m) => { m.geometry.dispose(); (m.material as any).map.dispose(); (m.material as THREE.Material).dispose(); m.removeFromParent(); }); }
}
async function tekstur(aset: Aset, t: string) {
  if (t[0] === '#') { const k = document.createElement('canvas'); k.width = k.height = 4; const c = k.getContext('2d')!; c.fillStyle = t; c.fillRect(0, 0, 4, 4); const x = new THREE.CanvasTexture(k); x.colorSpace = THREE.SRGBColorSpace; return x; }
  const k = document.createElement('canvas'); k.width = k.height = 128; const c = k.getContext('2d')!;
  if (t === 'batu') {
    c.fillStyle = '#7d766c'; c.fillRect(0, 0, 128, 128);
    let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 46; i++) { const x = r() * 128, y = r() * 128, w = 14 + r() * 26, h = 9 + r() * 14, l = 92 + r() * 46; for (const [ox, oy] of [[0, 0], [128, 0], [-128, 0], [0, 128], [0, -128]]) { c.fillStyle = `rgb(${l + 8},${l},${l - 12})`; c.strokeStyle = '#4c443c'; c.lineWidth = 2; c.beginPath(); c.ellipse(x + ox, y + oy, w / 2, h / 2, 0, 0, 7); c.fill(); c.stroke(); } }
  } else { const r = aset.kotak(t), n = Math.min(64, r.w * 2); c.drawImage(await aset.gambar(r.g), r.x, r.y, n, n, 0, 0, 128, 128); }
  const x = new THREE.CanvasTexture(k); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 4; return x;
}
