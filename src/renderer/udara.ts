import * as THREE from 'three';
import { uDunia, ACAK } from './bahan';
import { PITCH } from '../config/konfig';

/** Segala yang melayang: serbuk cahaya, kunang-kunang, daun, kupu-kupu, percik hujan, asap, pendar obor, burung kuntul, dan semburan debu. Semua digerakkan GPU. */
const u = { ...uDunia, uSkala: { value: 600 }, uCerah: { value: 1 }, uDaun: { value: new THREE.Color('#6f9a3a') }, uKupu: { value: 1 }, uDalam: { value: 0 }, uKawan: { value: new THREE.Vector4(0, 0, -1, 0) } };
const V = `attribute vec4 s; attribute float j; uniform float uT,uAngin,uSkala,uMalam,uSiang,uHujan,uCerah,uKupu,uDalam; uniform vec3 uFokus; uniform vec4 uKawan; varying float vJ,vA,vF; varying vec4 vS;
${ACAK}
void main(){ vJ=j; vS=s; vF=0.; vA=1.; vec3 p; float uk=.1; vec3 kotak = vec3(34.,7.,30.);
 if (j<.5) { vec3 v = vec3(.28,.05,.10); p = s.xyz*kotak + v*uT + vec3(sin(uT*.5+s.w*40.),sin(uT*.8+s.w*70.)*.6,0.)*.5; p = uFokus + mod(p-uFokus,kotak)-kotak*vec3(.5,0.,.62); uk=.035+.05*s.w; vA=(.25+.75*uDalam)*uSiang*uCerah*(.4+.6*sin(uT*1.3+s.w*50.)); }
 else if (j<1.5) { p = s.xyz*vec3(34.,1.,30.); p.xz += vec2(sin(uT*.37+s.w*30.)+.5*sin(uT*.9+s.x*20.), cos(uT*.31+s.w*50.)+.5*sin(uT*.7+s.y*30.))*1.5; vec3 k=vec3(34.,1.,30.); p.xz = uFokus.xz + mod(p.xz-uFokus.xz,k.xz)-k.xz*vec2(.5,.62); p.y=.35+s.y*1.7+.3*sin(uT*.8+s.x*30.); uk=.34; vA=uMalam*(1.-uDalam)*(1.-uHujan)*pow(max(0.,sin(uT*(.8+s.w)+s.w*60.)),3.); }
 else if (j<2.5) { float g=uAngin*(.7+.5*s.w); p = s.xyz*kotak; p.y = mod(s.y*7. - g*.55, 7.); p.xz += vec2(g*.75+sin(g*1.7+s.w*30.)*.6, cos(g*1.3+s.x*20.)*.5); p.xz = uFokus.xz + mod(p.xz-uFokus.xz,kotak.xz)-kotak.xz*vec2(.5,.62); uk=.17+.08*s.w; vF=g*2.2+s.w*20.; vA=(1.-uDalam)*smoothstep(0.,.5,p.y); }
 else if (j<3.5) { float c=floor(uT*1.7+s.w), f=fract(uT*1.7+s.w); vec2 q=vec2(h2(vec2(s.x*91.,c)),h2(vec2(s.y*83.,c+7.))); p=vec3(uFokus.x+(q.x-.5)*32.,.05,uFokus.z+(q.y-.62)*28.); uk=.08+.42*f; vF=f; vA=min(1.,uHujan*1.3)*step(s.w,uHujan+.12)*(1.-uDalam)*(1.-f)*.7; }
 else if (j<4.5) { vec2 k=vec2(34.,30.); vec2 r = s.xz*k + vec2(sin(uT*.6+s.w*30.)*2.+uT*.12, cos(uT*.5+s.x*30.)*1.6); p.xz = uFokus.xz + mod(r-uFokus.xz,k)-k*vec2(.5,.62); p.y=.5+.35*sin(uT*2.3+s.w*40.)+s.y*.6; uk=.42; vF=abs(sin(uT*11.+s.w*30.)); vA=step(.5,uKupu); }
 else { float i=s.x*9.; float sisi=mod(i,2.)<1.?-1.:1.; float b=ceil(i*.5); p=vec3(uKawan.x+b*sisi*1.1+sin(uT+i)*.12, 5.6+.2*sin(uT*1.3+i), uKawan.y+b*.95); if (s.y>.5) p=vec3(p.x-1.6,.06,p.z-2.6); uk=s.y>.5?.8:.92; vF=sin(uT*7.+i*.8); vA=uKawan.z>0.?1.:0.; }
 vec4 v = viewMatrix*vec4(p,1.); gl_Position = projectionMatrix*v; gl_PointSize = vA<.01 ? 0. : max(1.5, uk*uSkala/-v.z); if (vA<.01) gl_Position=vec4(9.,9.,9.,1.); }`;
const F = `varying float vJ,vA,vF; varying vec4 vS; uniform vec3 uSurya,uDaun; uniform float uSiang,uMalam;
void main(){ vec2 p = gl_PointCoord*2.-1.; float r=length(p); vec3 c; float a;
 if (vJ<.5) { a=exp(-r*r*4.)*.7; c=uSurya*1.3; }
 else if (vJ<1.5) { a=exp(-r*r*26.)+.28*exp(-r*r*4.); c=vec3(1.5,2.1,.55)*1.5; }
 else if (vJ<2.5) { float k=cos(vF),s=sin(vF); p=mat2(k,-s,s,k)*p; p.y/=.25+.75*abs(cos(vF*.7)); float d=abs(p.y)-.42*(1.-p.x*p.x); if (d>0.||abs(p.x)>1.) discard; a=.95; c=mix(uDaun,uDaun*vec3(1.5,1.2,.6),vS.x)*(.25+.75*uSiang)*(abs(p.y)<.05?.7:1.); }
 else if (vJ<3.5) { p.y/=${Math.sin(PITCH).toFixed(3)}; r=length(p); a=smoothstep(.16,.0,abs(r-.8)); c=vec3(.85,.93,1.)*(.35+.65*uSiang); }
 else if (vJ<4.5) { p.x=abs(p.x)/max(.18,vF); float d=length((p-vec2(.48,-.18))/vec2(.46,.5)); float e=length((p-vec2(.36,.42))/vec2(.32,.34)); if (min(d,e)>1.) discard; float g=min(d,e); c=mix(vS.w<.33?vec3(1.,.62,.12):vS.w<.66?vec3(.35,.62,1.):vec3(1.,.95,.75), vec3(.12,.08,.08), smoothstep(.72,.9,g)); a=1.; }
 else { float x=abs(p.x); float y=p.y - vF*.34*x*x + .18*x; float d = abs(y)-.13*(1.-x*.86); float b=length(p*vec2(5.5,1.7)-vec2(0.,.1))-.72; if (min(d,b*.2)>0.) discard; if (vS.y>.5) { c=vec3(.02,.04,.08); a=.22; } else { c=mix(vec3(.80,.84,.92),vec3(1.,1.,.96),smoothstep(-.35,.25,p.y+x*.3))*(.75+.25*uSiang)*(x>.8?.5:1.); a=1.; } }
 if (a*vA<.004) discard; gl_FragColor=vec4(c, a*vA); }`;
const VS = `attribute vec4 s; attribute vec3 q; uniform float uT,uSkala,uMalam,uAngin,uDalam,uHujan; varying float vJ,vA; varying vec2 vR;
void main(){ vJ=s.w; vec3 p=q; float uk; if (s.w<.5) { float f=fract(uT*.16+s.x); p+=vec3(sin(uT*.7+s.y*20.)*.12*f+f*f*1.5, f*3.1, -f*.5)+vec3(s.y-.5,0.,s.z-.5)*.3; uk=.45+1.5*f; vA=.34*(1.-f)*smoothstep(0.,.12,f); }
 else if (s.w<1.5) { uk=5.6*(1.+.05*sin(uT*9.+q.x*3.)); vA=max(uMalam,uDalam*.55)*.4*(1.-uHujan*(1.-uDalam)); p.y+=1.55; } else if (s.w>2.5) { uk=2.1+.9*uHujan; vA=smoothstep(.12,.5,uMalam)*.62; p.y+=4.42; } else { float f=fract(uT*.55+s.x); p+=vec3(sin(uT*3.+s.y*30.)*.16+f*.3, 1.6+f*1.6, 0.); uk=.07; vA=uMalam*(1.-f)*(1.-uDalam)*(1.-uHujan); }
 vR=vec2(s.x*6.3+uT*.2,s.y); vec4 v=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; gl_PointSize=vA<.01?0.:uk*uSkala/-v.z; if (vA<.01) gl_Position=vec4(9.,9.,9.,1.); }`;
const FS = `varying float vJ,vA; varying vec2 vR; uniform float uSiang; uniform vec3 uLangit; ${ACAK}
void main(){ vec2 p=gl_PointCoord*2.-1.; float r=length(p); if (r>1.) discard; if (vJ<.5) { float n=ns(p*1.8+vR.x*3.)*.6+ns(p*4.+vR.x)*.4; gl_FragColor=vec4(mix(uLangit,vec3(.92),.6)*(.25+.7*uSiang), vA*(1.-r*r)*smoothstep(.18,.7,n+(1.-r)*.35)); } else if (vJ>2.5) { float g=pow(1.-r,3.)+.9*exp(-r*r*90.); gl_FragColor=vec4(vec3(1.7,1.32,.82)*g*vA,0.); } else if (vJ<1.5) { float g=pow(1.-r,2.4); gl_FragColor=vec4(vec3(1.7,.82,.26)*g, 0.); gl_FragColor.rgb*=vA; } else gl_FragColor=vec4(vec3(2.6,1.1,.25)*(1.-r)*vA,0.); }`;
const VB = `attribute vec4 l; attribute vec4 w; uniform float uT,uSkala; varying vec4 vC; void main(){ float f=(uT-l.w)/.7; vec3 p=position+vec3(l.x*f, l.y*f*1.6-2.2*f*f*l.y, l.z*f); p.y=max(p.y,.04); vec4 v=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; float hd=step(0.,f)*step(f,1.); vC=vec4(w.rgb,hd*(1.-f)*.85); gl_PointSize=hd*w.a*(.6+f)*uSkala/-v.z; if (hd<.5) gl_Position=vec4(9.,9.,9.,1.); }`;

export class Udara {
  grup = new THREE.Group(); private a?: THREE.Points; private b?: THREE.Points; private c: THREE.Points; private k = 0; private burung = 12;
  constructor() {
    const n = 240, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('l', new THREE.BufferAttribute(new Float32Array(n * 4).fill(-99), 4)); g.setAttribute('w', new THREE.BufferAttribute(new Float32Array(n * 4), 4));
    this.c = this.titik(g, VB, 'varying vec4 vC; void main(){ float r=length(gl_PointCoord*2.-1.); if (r>1.) discard; gl_FragColor=vec4(vC.rgb, vC.a*(1.-r*r*.6)); }', THREE.NormalBlending); this.grup.add(this.c);
  }
  private titik(g: THREE.BufferGeometry, v: string, f: string, b: THREE.Blending, pre = false) { const m = new THREE.ShaderMaterial({ vertexShader: v, fragmentShader: f, uniforms: u, transparent: true, depthWrite: false, blending: b }); if (pre) { m.blending = THREE.CustomBlending; m.blendSrc = THREE.SrcAlphaFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; } const p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = 8; return p; }
  /** Bagian per jenis: 0 serbuk, 1 kunang-kunang, 2 daun, 3 percik hujan, 4 kupu-kupu, 5 burung. */
  atur(n: number) {
    this.a?.removeFromParent(); this.a?.geometry.dispose(); const s: number[] = [], j: number[] = [], tb = (k: number, jml: number) => { for (let i = 0; i < jml; i++) { s.push(Math.random(), Math.random(), Math.random(), Math.random()); j.push(k); } };
    tb(0, n * 0.6); tb(1, n * 0.35); tb(2, n * 0.16); tb(3, n * 1.1); tb(4, Math.min(9, n * 0.05)); for (let i = 0; i < 9; i++) for (const y of [1, 0]) { s.push(i / 9 + 0.001, y, 0, 0); j.push(5); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(j.length * 3), 3)); g.setAttribute('s', new THREE.Float32BufferAttribute(s, 4)); g.setAttribute('j', new THREE.Float32BufferAttribute(j, 1)); this.a = this.titik(g, V, F, THREE.NormalBlending); this.grup.add(this.a);
  }
  /** Sumber tetap di zona: cerobong dan api. */
  sumber(asap: { x: number; y: number; z: number }[], api: { x: number; z: number; t?: number }[]) {
    this.b?.removeFromParent(); this.b?.geometry.dispose(); (this.b?.material as any)?.dispose(); this.b = undefined; const s: number[] = [], q: number[] = [];
    for (const a of asap) for (let i = 0; i < 16; i++) { s.push(i / 16, Math.random(), Math.random(), 0); q.push(a.x, a.y, a.z); } for (const a of api) { if ((a.t ?? 0) > 3) { s.push(0, 0, 0, 3); q.push(a.x, 0, a.z); continue; } s.push(0, 0, 0, 1); q.push(a.x, 0, a.z + 0.15); for (let i = 0; i < 5; i++) { s.push(i / 5, Math.random(), 0, 2); q.push(a.x, 0, a.z + 0.15); } }
    if (!s.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(q, 3)); g.setAttribute('s', new THREE.Float32BufferAttribute(s, 4));
    const m = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: u, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }); m.fragmentShader = FS.replace('gl_FragColor=vec4(mix(uLangit', 'float al=vA*(1.-r*r)*smoothstep(.18,.7,n+(1.-r)*.35); gl_FragColor=vec4(al*mix(uLangit').replace(', vA*(1.-r*r)*smoothstep(.18,.7,n+(1.-r)*.35));', ', al);');
    this.b = new THREE.Points(g, m); this.b.frustumCulled = false; this.b.renderOrder = 7; this.grup.add(this.b);
  }
  private d?: THREE.Points;
  /** Lampu kendaraan: [x, y, z, r, g, b, besar]. */
  sorotan(L: number[][], kuat: number) {
    if (!this.d) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(40 * 3), 3)); g.setAttribute('w', new THREE.BufferAttribute(new Float32Array(40 * 4), 4)); const m = new THREE.ShaderMaterial({ vertexShader: 'attribute vec4 w; uniform float uSkala; varying vec3 vC; void main(){ vC=w.rgb; vec4 v=viewMatrix*vec4(position,1.); gl_Position=projectionMatrix*v; gl_PointSize=w.a*uSkala/-v.z; }', fragmentShader: 'varying vec3 vC; void main(){ float r=length(gl_PointCoord*2.-1.); if (r>1.) discard; gl_FragColor=vec4(vC*(pow(1.-r,2.6)*.55+exp(-r*r*60.)),1.); }', uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }); this.d = new THREE.Points(g, m); this.d.frustumCulled = false; this.d.renderOrder = 8; this.grup.add(this.d); }
    const n = Math.min(40, L.length), p = this.d.geometry.attributes.position as THREE.BufferAttribute, w = this.d.geometry.attributes.w as THREE.BufferAttribute; for (let i = 0; i < n; i++) { const a = L[i]; p.setXYZ(i, a[0], a[1], a[2]); w.setXYZW(i, a[3] * kuat, a[4] * kuat, a[5] * kuat, a[6]); } this.d.geometry.setDrawRange(0, n); this.d.visible = kuat > 0.02 && n > 0; p.needsUpdate = w.needsUpdate = true;
  }
  semburan(x: number, z: number, warna: string, n = 8, daya = 1, y = 0.1) {
    const g = this.c.geometry, p = g.attributes.position, l = g.attributes.l, w = g.attributes.w, c = new THREE.Color(warna);
    for (let i = 0; i < n; i++) { const k = this.k++ % p.count, a = Math.random() * 6.28, d = (0.25 + Math.random() * 0.6) * daya; p.setXYZ(k, x + Math.cos(a) * 0.12, y, z + Math.sin(a) * 0.08); (l as any).setXYZW(k, Math.cos(a) * d, (0.35 + Math.random() * 0.7) * daya, Math.sin(a) * d * 0.7, u.uT.value); const t = 0.85 + Math.random() * 0.3; (w as any).setXYZW(k, c.r * t, c.g * t, c.b * t, 0.13 + Math.random() * 0.12); }
    p.needsUpdate = l.needsUpdate = w.needsUpdate = true;
  }
  perbarui(dt: number, tinggiLayar: number, proyeksi: number, o: { dalam: boolean; cerah: number; kupu: boolean; daun: string; fokus: THREE.Vector3; siang: boolean }) {
    u.uSkala.value = (tinggiLayar * proyeksi) / 2; u.uCerah.value = o.cerah; u.uDalam.value = o.dalam ? 1 : 0; u.uKupu.value = o.kupu ? 1 : 0; u.uDaun.value.set(o.daun); const k = u.uKawan.value;
    if (k.z > 0) { k.x += dt * 3.4; k.y -= dt * 1.1; if (k.x > o.fokus.x + 30) { k.z = -1; this.burung = 26 + Math.random() * 40; } } else if ((this.burung -= dt) < 0 && o.siang && !o.dalam) k.set(o.fokus.x - 26, o.fokus.z + 3, 1, 0); if (o.dalam || !o.siang) k.z = -1;
  }
}
