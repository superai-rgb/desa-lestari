import { url } from '../assets/aset';
/** Web Audio: musik berganti halus, efek tidak bertumpuk, dan baru menyala setelah pemain menyentuh layar. */
export class Suara {
  private ctx?: AudioContext; private buf = new Map<string, Promise<AudioBuffer | null>>(); private vol: Record<string, GainNode> = {};
  private main?: { k: string; s: AudioBufferSourceNode; g: GainNode }; private latar?: { k: string; s: AudioBufferSourceNode; g: GainNode }; private akhir = new Map<string, number>();
  atur = { musik: 0.5, efek: 0.8, bisuMusik: false, bisuEfek: false }; gagal = new Set<string>();
  constructor() { try { Object.assign(this.atur, JSON.parse(localStorage.getItem('dl-suara') || '{}')); } catch { /* abaikan */ } }
  bangun() {
    if (!this.ctx) { this.ctx = new AudioContext(); for (const n of ['musik', 'efek']) { this.vol[n] = this.ctx.createGain(); this.vol[n].connect(this.ctx.destination); } this.terapkan(); }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }
  terapkan() {
    if (this.ctx) { this.vol.musik.gain.value = this.atur.bisuMusik ? 0 : this.atur.musik; this.vol.efek.gain.value = this.atur.bisuEfek ? 0 : this.atur.efek; }
    try { localStorage.setItem('dl-suara', JSON.stringify(this.atur)); } catch { /* abaikan */ }
  }
  private muat(k: string) {
    const p = k.replace(/^web\//, '');
    if (!this.buf.has(p)) this.buf.set(p, fetch(url(p)).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); }).then((b) => this.ctx!.decodeAudioData(b)).catch(() => { this.gagal.add(p); console.warn('Suara gagal:', p); return null; }));
    return this.buf.get(p)!;
  }
  async efek(n: string, laju = 1) {
    if (!this.ctx || this.atur.bisuEfek) return; const k = n.includes('/') ? n : `audio/efek/${n}.wav`, t = this.ctx.currentTime;
    if (t - (this.akhir.get(k) ?? -1) < 0.07) return; this.akhir.set(k, t);
    const b = await this.muat(k); if (!b) return; const s = this.ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = laju; s.connect(this.vol.efek); s.start();
  }
  private async putar(slot: 'main' | 'latar', k: string | null, v: number) {
    if (!this.ctx || (this[slot]?.k ?? null) === k) return; const lama = this[slot], c = this.ctx;
    if (lama) { lama.g.gain.setTargetAtTime(0, c.currentTime, 0.5); lama.s.stop(c.currentTime + 2.5); }
    if (!k) { this[slot] = undefined; return; }
    const g = c.createGain(), s = c.createBufferSource(); g.gain.value = 0; g.connect(this.vol.musik); s.connect(g); s.loop = true; this[slot] = { k, s, g };
    const b = await this.muat(k); if (this[slot]?.s !== s) return; s.buffer = b; s.start(); g.gain.setTargetAtTime(v, c.currentTime, 0.8);
  }
  musik(k: string | null) { this.putar('main', k, 1); }
  suasana(k: string | null) { this.putar('latar', k, 0.55); }
  /** Volume suara latar (hujan) mengikuti derasnya hujan. */
  kerasLatar(v: number) { if (this.latar && this.ctx) this.latar.g.gain.setTargetAtTime(v, this.ctx.currentTime, 0.6); }
  private nada(f: number[], lama: number, tipe: OscillatorType, v: number, tunda = 0) { if (!this.ctx || this.atur.bisuEfek) return; const c = this.ctx, t = c.currentTime + tunda, g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.012); g.gain.setValueAtTime(v, t + lama * 0.7); g.gain.exponentialRampToValueAtTime(0.001, t + lama); g.connect(this.vol.efek); for (const q of f) { const o = c.createOscillator(); o.type = tipe; o.frequency.value = q; o.connect(g); o.start(t); o.stop(t + lama + 0.02); } }
  klakson(motor: boolean) { const f = motor ? [620, 640] : [392, 494]; this.nada(f, 0.13, 'square', 0.05); this.nada(f, 0.2, 'square', 0.05, 0.19); }
  bel() { this.nada([1046, 1052], 0.24, 'triangle', 0.09); this.nada([784, 790], 0.24, 'triangle', 0.09, 0.31); }
  private derau?: AudioBuffer;
  deru() { if (!this.ctx || this.atur.bisuEfek) return; const c = this.ctx; if (!this.derau) { this.derau = c.createBuffer(1, c.sampleRate * 0.5, c.sampleRate); const d = this.derau.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); } const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.derau; f.type = 'lowpass'; f.frequency.value = 240; g.gain.value = 0.5; s.connect(f); f.connect(g); g.connect(this.vol.efek); s.start(); }
  get detik() { return this.ctx?.currentTime ?? performance.now() / 1000; }
}
