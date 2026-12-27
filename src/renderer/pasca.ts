import * as THREE from 'three';
import { uDunia, ACAK } from './bahan';
import type { Mutu } from '../config/konfig';

const V = 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const TURUN = `varying vec2 vU; uniform sampler2D t; uniform vec2 px; uniform float pertama; void main(){ vec4 a = texture2D(t,vU)*4.; a += texture2D(t,vU+px*vec2(-1,-1)); a += texture2D(t,vU+px*vec2(1,-1)); a += texture2D(t,vU+px*vec2(-1,1)); a += texture2D(t,vU+px*vec2(1,1)); gl_FragColor = min(a/8., vec4(6.)); }`;
const NAIK = `varying vec2 vU; uniform sampler2D t; uniform sampler2D b; uniform vec2 px; uniform float r; void main(){ vec4 a = texture2D(t,vU+px*vec2(-1.,0.))*2.+texture2D(t,vU+px*vec2(1.,0.))*2.+texture2D(t,vU+px*vec2(0.,1.))*2.+texture2D(t,vU+px*vec2(0.,-1.))*2.+texture2D(t,vU+px*vec2(-1.,1.))+texture2D(t,vU+px*vec2(1.,1.))+texture2D(t,vU+px*vec2(-1.,-1.))+texture2D(t,vU+px*vec2(1.,-1.)); gl_FragColor = mix(texture2D(b,vU), a/12., r); }`;
const AKHIR = `varying vec2 vU; uniform sampler2D t,k1,k2,pendar; uniform float uT,uMalam,uSiang,uBasah,uBloom,uMiring,uSinar,uKilat,uHangat,uAspek,uVin; uniform vec3 uSurya; uniform float uDatang;
${ACAK}
vec3 lembut(vec3 c){ vec3 x = max(c-.76, 0.); return min(c, .76) + .30*(1.-exp(-x/.30)); }
void main(){ vec2 u = vU; vec3 c = texture2D(t,u).rgb;
 #ifdef EFEK
 float f = max(smoothstep(.76,1.1,u.y), smoothstep(.15,-.12,u.y)*.8)*uMiring; if (f > .01) { vec3 a = texture2D(k1,u).rgb, b = texture2D(k2,u).rgb; c = f < .5 ? mix(c,a,f*2.) : mix(a,b,f*2.-1.); }
 vec3 p = texture2D(pendar,u).rgb; c = mix(c, p, .05*uBloom) + max(p-.62,0.)*.55*uBloom;
 if (uSinar > .01) { vec2 q = (u-vec2(uDatang*.5+.5,1.15))*vec2(uAspek,1.); float s = atan(q.x,-q.y); float b = ns(vec2(s*13.+uT*.05,uT*.06))*.6+ns(vec2(s*31.-uT*.07,3.))*.4; b = smoothstep(.45,.85,b)*smoothstep(1.35,.15,length(q)); c += uSurya*b*uSinar*(.35+.65*dot(p,vec3(.33))); }
 #endif
 float l = dot(c,vec3(.2126,.7152,.0722)); c = mix(vec3(l), c, 1.12 - .10*uBasah);
 c = mix(c*mix(vec3(.90,.97,1.10), vec3(1.), smoothstep(0.,.42,l)), c*vec3(1.04,1.01,.95), smoothstep(.3,.9,l)*uSiang); c *= mix(vec3(1.), vec3(1.07,.99,.90), uHangat); c *= mix(vec3(1.), vec3(.86,.94,1.14), uMalam*.75);
 c = mix(c, c*c*(3.-2.*min(c,1.)), .16); c += uKilat*vec3(.75,.82,1.)*(.25+l); 
 float v = length((u-.5)*vec2(1.05,1.)); c *= 1. - uVin*smoothstep(.36,.86,v); c = lembut(c); c += (h2(gl_FragCoord.xy+fract(uT)*61.)-.5)/255.*1.5;
 gl_FragColor = vec4(c,1.);
 #include <colorspace_fragment>
}`;

/** Rantai pascaproses: pendar (bloom), fokus miring ala diorama, berkas cahaya, dan pewarnaan sinematik. */
export class Pasca {
  uk = { uBloom: { value: 1 }, uMiring: { value: 1 }, uSinar: { value: 0 }, uKilat: { value: 0 }, uHangat: { value: 0 }, uAspek: { value: 1 }, uVin: { value: 0.42 }, uDatang: { value: 0 } };
  private utama?: THREE.WebGLRenderTarget; private kecil: THREE.WebGLRenderTarget[] = []; private naikan: THREE.WebGLRenderTarget[] = []; private layar = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); private kam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); private sc = new THREE.Scene(); private warna = new THREE.Color();
  private mT = this.mat(TURUN, { t: { value: null }, px: { value: new THREE.Vector2() }, pertama: { value: 0 } }); private mN = this.mat(NAIK, { t: { value: null }, b: { value: null }, px: { value: new THREE.Vector2() }, r: { value: 0.6 } }); private mA!: THREE.ShaderMaterial;
  constructor(private gl: THREE.WebGLRenderer, private k: Mutu) { this.layar.frustumCulled = false; this.sc.add(this.layar); this.atur(k); }
  private mat(f: string, u: any) { return new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false }); }
  atur(k: Mutu) { this.k = k; this.mA?.dispose(); this.mA = this.mat(AKHIR, { t: { value: null }, k1: { value: null }, k2: { value: null }, pendar: { value: null }, ...uDunia, ...this.uk }); if (k.bloom) this.mA.defines = { EFEK: 1 }; this.uk.uMiring.value = k.miring; this.ukuran(); }
  ukuran() {
    [this.utama, ...this.kecil, ...this.naikan].forEach((r) => r?.dispose()); this.kecil = []; this.naikan = []; const s = this.gl.getDrawingBufferSize(new THREE.Vector2()), hf = this.gl.extensions.has('EXT_color_buffer_float') || this.gl.extensions.has('EXT_color_buffer_half_float'), tipe = hf ? THREE.HalfFloatType : THREE.UnsignedByteType;
    this.utama = new THREE.WebGLRenderTarget(Math.max(1, s.x), Math.max(1, s.y), { type: tipe, samples: this.k.contoh, stencilBuffer: true }); this.uk.uAspek.value = s.x / Math.max(1, s.y);
    for (let i = 0, w = s.x, h = s.y; i < this.k.bloom + (this.k.bloom ? 1 : 0); i++) { w = Math.max(2, w >> 1); h = Math.max(2, h >> 1); const o = { type: tipe, depthBuffer: false }; this.kecil.push(new THREE.WebGLRenderTarget(w, h, o)); this.naikan.push(new THREE.WebGLRenderTarget(w, h, o)); }
  }
  private lintas(m: THREE.ShaderMaterial, ke: THREE.WebGLRenderTarget | null) { this.layar.material = m; this.gl.setRenderTarget(ke); this.gl.render(this.sc, this.kam); }
  gambar(scene: THREE.Scene, cam: THREE.Camera) {
    const gl = this.gl; gl.setRenderTarget(this.utama!); gl.setClearColor(gl.getClearColor(this.warna), 1); gl.clear(true, true, true); gl.render(scene, cam); let s = this.utama!; const a = this.mA.uniforms; gl.shadowMap.autoUpdate = false;
    for (const r of this.kecil) { this.mT.uniforms.t.value = s.texture; this.mT.uniforms.px.value.set(1 / s.width, 1 / s.height); this.lintas(this.mT, r); s = r; }
    for (let i = this.kecil.length - 2; i >= 0; i--) { this.mN.uniforms.t.value = s.texture; this.mN.uniforms.b.value = this.kecil[i].texture; this.mN.uniforms.px.value.set(1 / s.width, 1 / s.height); this.mN.uniforms.r.value = i ? 0.62 : 0.8; this.lintas(this.mN, this.naikan[i]); s = this.naikan[i]; }
    a.t.value = this.utama!.texture; a.k1.value = this.kecil[0]?.texture ?? null; a.k2.value = this.naikan[1]?.texture ?? null; a.pendar.value = s.texture; this.lintas(this.mA, null); gl.shadowMap.autoUpdate = true;
  }
}
