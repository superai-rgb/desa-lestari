import * as THREE from 'three';
/** Uniform dan potongan shader yang dipakai bersama oleh tanah, sprite, rumput, air, dan partikel. */
export const uDunia = {
  uT: { value: 0 }, uAngin: { value: 0 }, uAwan: { value: 0.4 }, uKabut: { value: 0 }, uBasah: { value: 0 }, uHujan: { value: 0 }, uGenang: { value: 0 }, uKeruh: { value: 0 }, uPeta2: { value: null as THREE.Texture | null }, uSungai: { value: new THREE.Vector4(0, 0, -1, -1) }, uLampu: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, -99, 0, 0)) }, uKaki: { value: 0 }, uMalam: { value: 0 }, uSiang: { value: 1 },
  uLangit: { value: new THREE.Color('#bfe3f0') }, uSurya: { value: new THREE.Color('#fff') }, uArah: { value: new THREE.Vector3(0, 1, 0) },
  uPemain: { value: new THREE.Vector3() }, uLayar: { value: new THREE.Vector4(0, 0, 1, 1) }, uFokus: { value: new THREE.Vector3() },
  uPeta: { value: null as THREE.Texture | null }, uPad: { value: 24 }, uUkuranPeta: { value: new THREE.Vector2(1, 1) },
};
export const ACAK = `
float h2(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float ns(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x), mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x), f.y); }
float fb(vec2 p){ return ns(p)*.58 + ns(p*2.1+7.)*.28 + ns(p*4.3+3.)*.14; }
`;
/** Peta tanah: r jalan, g pasir, b air, a jarak ke tepi air / 6 petak. Tepinya digeser noise supaya organik. */
export const PETA = `
uniform sampler2D uPeta; uniform float uPad; uniform vec2 uUkuranPeta;
vec4 petaTanah(vec2 p){ vec2 q = p + (vec2(ns(p*.9),ns(p*.9+19.))-.5)*.62 + (vec2(ns(p*3.1+5.),ns(p*3.1+31.))-.5)*.2; return texture2D(uPeta,(q+uPad)/uUkuranPeta); }
/** Peta kedua: r aspal, g cor, b paving, a kerikil. Tepinya lurus, tidak digeser noise. */
uniform sampler2D uPeta2;
vec4 petaJalan(vec2 p){ return texture2D(uPeta2,(p+uPad)/uUkuranPeta); }
vec3 ronaRumput(vec2 p){ return mix(vec3(.74,.88,.76), vec3(1.2,1.1,.9), smoothstep(.2,.8,fb(p*.07+9.))); }
`;
const SERAGAM = `varying vec3 vW; uniform float uT,uAwan,uKabut,uBasah,uHujan,uGenang,uMalam,uSiang; uniform vec3 uLangit,uSurya,uArah,uPemain; uniform vec4 uLayar;`;

type Tambahan = { vPar?: string; vMulai?: string; vAkhir?: string; fPar?: string; fWarna?: string; fNormal?: string; fAkhir?: string; uniforms?: Record<string, any>; kunci: string };
/** Menyisipkan awan berjalan, kabut rendah, dan efek khusus ke material Lambert bawaan three. */
export function hidupkan<T extends THREE.Material>(m: T, o: Tambahan): T {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uDunia, o.uniforms ?? {});
    s.vertexShader = `varying vec3 vW; uniform float uT,uAngin; uniform vec3 uPemain;\n${ACAK}\n${o.vPar ?? ''}\n` + s.vertexShader
      .replace('#include <uv_vertex>', '#include <uv_vertex>\n' + (o.vAkhir ?? ''))
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${o.vMulai ?? ''}\n vec4 wP = vec4(transformed,1.);\n #ifdef USE_INSTANCING\n wP = instanceMatrix * wP;\n #endif\n vW = (modelMatrix * wP).xyz;`);
    s.fragmentShader = `${SERAGAM}\n${ACAK}\n${o.fPar ?? ''}\n` + s.fragmentShader
      .replace('#include <map_fragment>', '#include <map_fragment>\n' + (o.fWarna ?? ''))
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n' + (o.fNormal ?? ''))
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n float awan = uAwan * smoothstep(.42,.72, fb(vW.xz*.05 + uT*vec2(.022,.013)));\n reflectedLight.directDiffuse *= 1. - awan;`)
      .replace('#include <opaque_fragment>', `${o.fAkhir ?? ''}\n#include <opaque_fragment>`)
      .replace('#include <fog_fragment>', `#ifdef USE_FOG
 float kb = smoothstep(fogNear, fogFar, vFogDepth);
 kb = 1. - (1.-kb) * (1. - clamp(uKabut * exp(-max(vW.y,0.)*.55) * (.15+.75*fb(vW.xz*.16+uT*vec2(.05,.02))) * smoothstep(13.,36.,vFogDepth), 0., .8));
 gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, kb);
#endif`);
  };
  m.customProgramCacheKey = () => o.kunci; return m;
}
