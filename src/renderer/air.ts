import * as THREE from 'three';
import { uDunia, ACAK, PETA } from './bahan';
const KABUT = { fogColor: { value: new THREE.Color() }, fogNear: { value: 26 }, fogFar: { value: 74 } };
export const uAir = { ...uDunia, uOmbak: { value: 0 }, ...KABUT };
const V = 'varying vec3 vW; varying float vD; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vec4 v = viewMatrix*w; vD = -v.z; gl_Position = projectionMatrix*v; }';
/** Air: warna menurut kedalaman, riak, kilau matahari, buih di tepi, ombak pantai, dan cincin hujan. Menandai stensil agar sprite bisa memantul. */
const F = `varying vec3 vW; varying float vD; uniform float uT,uHujan,uGenang,uKeruh,uMalam,uSiang,uOmbak; uniform vec4 uSungai; uniform vec3 uLangit,uSurya,uArah,fogColor; uniform float fogNear,fogFar;
${ACAK}${PETA}
float arus(vec2 p){ vec2 a = smoothstep(uSungai.xy-1.2, uSungai.xy+.4, p) * (1.-smoothstep(uSungai.zw-.4, uSungai.zw+1.2, p)); return a.x*a.y; }
float riak(vec2 p){ return ns(p*1.1+vec2(uT*.22,uT*.13))*.55 + ns(p*2.6-vec2(uT*.31,-uT*.2))*.3 + ns(p*6.1+vec2(-uT*.5,uT*.44))*.15; }
float riakA(vec2 p, float al){ vec2 v = vec2(0., uT*1.35); return al<.01 ? riak(p) : al>.99 ? riak(p-v) : mix(riak(p), riak(p-v), al); }
void main(){ vec2 p = vW.xz; vec4 m = petaTanah(p); float pasang = (uGenang*.8+uHujan*.2)*(1.-uOmbak*.6)*.15; float air = smoothstep(.44-pasang,.52-pasang,m.b); if (air < .02) discard; float al = arus(p); vec2 q0 = p; float d = m.a*6. + (m.b-.5);
 float e=.09, a=riakA(p,al), bx=riakA(p+vec2(e,0.),al), bz=riakA(p+vec2(0.,e),al); vec3 N = normalize(vec3((a-bx)*2.6, 1., (a-bz)*2.6)); vec3 pv = normalize(cameraPosition - vW), R = reflect(-pv, N);
 float dalam = 1.-exp(-max(d,0.)*.62); vec3 dasar = mix(vec3(.17,.46,.42), mix(vec3(.015,.15,.20), vec3(.01,.17,.33), uOmbak), dalam); dasar = mix(dasar, vec3(.36,.215,.085), uKeruh*mix(.88,.25,uOmbak)); dasar += (a-.5)*.10; float terang = .16 + .84*(1.-uMalam); dasar *= terang;
 float fr = (.07 + .7*pow(1.-max(dot(N,pv),0.),3.)) * (1.-.45*uKeruh); vec3 c = mix(dasar, uLangit*(.75+.5*R.y), fr);
 float kaustik = pow(1.-abs(ns(p*2.3+uT*.3)-ns(p*2.3-uT*.27+9.)), 26.) * (1.-dalam*.75); c += kaustik*.30*uSurya*uSiang;
 vec3 H = normalize(uArah + pv); float kl = pow(max(dot(normalize(N*vec3(1.7,1.,1.7)),H),0.), 240.); c += uSurya * kl * (1.6*uSiang + .7*uMalam) ;
 float tp = d + (ns(p*3.+uT*.2)-.5)*.35; float lp = .28 + .13*sin(uT*.9 + ns(p*.5)*6.); float buih = smoothstep(.13,.0,abs(tp-lp))*.55 + (1.-smoothstep(.0,.26,tp))*.6;
 if (uOmbak > .5) { float g = fract(d*.24 + uT*.11 + ns(p*.22)*.5); float pita = smoothstep(.80,.97,g)*(1.-smoothstep(.97,1.,g)); buih += pita * (1.-smoothstep(1.,7.5,d)) * smoothstep(.25,.65,ns(p*vec2(2.2,5.)+uT*.3)) * 1.1; buih += smoothstep(.72,.9,ns(p*vec2(.9,2.6)+vec2(uT*.4,-uT*.3)))*.16*dalam; }
 float garis = smoothstep(.66,.95, ns(vec2(q0.x*5.2+ns(vec2(q0.x*.8,(q0.y-uT*1.5)*.5))*2.4, (q0.y - uT*1.75)*.42))) * smoothstep(.35,.7,ns(vec2(q0.x*1.1,(q0.y-uT*1.75)*.3+9.))) * al; buih += garis*(.22+.3*uGenang);
 c = mix(c, mix(vec3(.96,.99,1.), vec3(.82,.74,.62), uKeruh*.6)*(.25+.75*terang), clamp(buih,0.,1.)*.85); p = q0;
 if (uHujan > .02) { vec2 q = floor(p*2.2), f = fract(p*2.2)-.5; float h=h2(q), k=fract(uT*1.1+h*9.); c += uHujan*.42*smoothstep(.05,.0,abs(length(f+(vec2(h2(q+3.),h2(q+8.))-.5)*.4)-k*.45))*(1.-k); }
 c = mix(c, fogColor, smoothstep(fogNear,fogFar,vD)); gl_FragColor = vec4(c, air*mix(.72,.97,clamp(d*.8,0.,1.))); }`;
const FT = `varying vec3 vW; varying vec2 vU; uniform float uT,uMalam; ${ACAK}
void main(){ float s = ns(vec2(vU.x*22., vU.y*3.+uT*2.6))*.6 + ns(vec2(vU.x*52., vU.y*6.+uT*4.4))*.4; float t = smoothstep(.05,.0,vU.x)+smoothstep(.95,1.,vU.x); float b = smoothstep(.22,.0,vU.y);
 float a = .55 + .4*s + b*.4; vec3 c = mix(vec3(.32,.62,.78), vec3(1.), smoothstep(.42,.72,s)+b*.7); gl_FragColor = vec4(c*(.2+.8*(1.-uMalam)), clamp(a*(1.-t*ns(vec2(vU.y*14.+uT*3.,1.))),0.,.95)); }`;

/** Genangan di jalan dan tanah rendah. Meluas selama hujan, surut sesudahnya, dan memantulkan benda di atasnya. */
const G = `varying vec3 vW; varying float vD; uniform float uT,uHujan,uGenang,uKeruh,uMalam,uSiang,uKaki; uniform vec3 uLangit,uSurya,fogColor,uPemain; uniform float fogNear,fogFar; uniform vec4 uLampu[4];
${ACAK}${PETA}
void main(){ vec2 p = vW.xz; vec4 k = petaJalan(p), t = petaTanah(p); if (t.b > .3) discard; float keras = max(max(k.r,k.g),k.b), jalan = max(keras, t.r); float tepi = 1.-smoothstep(.5,.98,keras); float lahan = 1.-smoothstep(.3,.5,keras);
 float h = fb(p*.36+3.)*.74 + ns(p*1.9)*.26 - tepi*.10*(1.-lahan) + lahan*.16 + (1.-smoothstep(.4,.6,jalan))*.07; float muka = .24 + .40*uGenang; float a = smoothstep(0.,.045, muka - h) * smoothstep(.0,.10,uGenang); if (a < .02) discard;
 float e=.08, w=ns(p*1.6+uT*.5)*.6+ns(p*4.-uT*.7)*.4; vec3 N = normalize(vec3((w-ns((p+vec2(e,0.))*1.6+uT*.5)*.6-ns((p+vec2(e,0.))*4.-uT*.7)*.4)*.5,1.,(w-ns((p+vec2(0.,e))*1.6+uT*.5)*.6-ns((p+vec2(0.,e))*4.-uT*.7)*.4)*.5));
 float cc = 0.; if (uHujan > .02) { for (int i=0;i<2;i++) { float s = i==0 ? 2.4 : 3.3; vec2 q = floor(p*s+float(i)*7.3), f = fract(p*s+float(i)*7.3)-.5; float r=h2(q+float(i)*31.), z=fract(uT*1.2+r*9.); cc += smoothstep(.055,.0,abs(length(f+(vec2(h2(q+3.),h2(q+8.))-.5)*.4)-z*.42))*(1.-z)*step(h2(q+11.), uHujan+.15); } }
 float dk = length(p-uPemain.xz); cc += uKaki * smoothstep(.09,.0,abs(fract(dk*1.5-uT*1.8)-.5)-.40) * (1.-smoothstep(.25,1.5,dk));
 vec3 pv = normalize(cameraPosition-vW), R = reflect(-pv,N); float fr = .16 + .6*pow(1.-max(dot(N,pv),0.),2.6); vec3 c = mix(vec3(.10,.095,.09)*(.25+.75*uSiang), vec3(.24,.17,.10)*(.25+.75*uSiang), smoothstep(.45,.95,uGenang)); c = mix(c, uLangit*(.62+.3*w), fr);
 for (int i=0;i<4;i++) { vec3 L = uLampu[i].xyz - vW; float d = length(L); L/=d; vec3 r2 = normalize(vec3(R.x,R.y*.55,R.z)); c += vec3(1.,.72,.40) * uLampu[i].w * pow(max(dot(r2, normalize(L*vec3(1.,.55,1.))),0.), 34.) * .75; }
 c += cc*.30*(.3+.7*uSiang); c = mix(c, fogColor, smoothstep(fogNear,fogFar,vD)); gl_FragColor = vec4(c, a*mix(.62,.86,uGenang)); }`;
export function genangan(w: number, h: number) {
  const g = new THREE.PlaneGeometry(w + 48, h + 48).rotateX(-Math.PI / 2).translate(w / 2, 0.02, h / 2), m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: G, uniforms: uAir, transparent: true, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilZPass: THREE.ReplaceStencilOp })); m.renderOrder = 3; m.frustumCulled = false; m.onBeforeRender = () => {}; return m;
}
export function permukaanAir(w: number, h: number) {
  const g = new THREE.PlaneGeometry(w + 48, h + 48).rotateX(-Math.PI / 2).translate(w / 2, 0.02, h / 2);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: F, uniforms: uAir, transparent: true, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilZPass: THREE.ReplaceStencilOp }));
  m.renderOrder = 3; m.frustumCulled = false; return m;
}
export function airTerjun(x: number, z: number, w: number, h: number) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0), new THREE.ShaderMaterial({ vertexShader: 'varying vec3 vW; varying vec2 vU; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW=w.xyz; vU=uv; gl_Position = projectionMatrix*viewMatrix*w; }', fragmentShader: FT, uniforms: uAir, transparent: true, depthWrite: false }));
  m.position.set(x, 0, z); m.renderOrder = 5; return m;
}
