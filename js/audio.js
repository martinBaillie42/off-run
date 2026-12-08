// WebAudio: synthesized engine, sound effects and three original procedural "radio stations".

const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

export const STATIONS = [
  { name: 'NEON DRIFT', bpm: 116, key: 57, prog: [[0, 'm'], [-4, 'M'], [3, 'M'], [-2, 'M']], style: 0, seed: 11 },
  { name: 'PALM STATIC', bpm: 98, key: 50, prog: [[0, 'm'], [-4, 'M'], [5, 'm'], [7, 'M']], style: 1, seed: 23 },
  { name: 'HYPERLINE', bpm: 132, key: 52, prog: [[0, 'm'], [-2, 'M'], [-4, 'M'], [-2, 'M']], style: 2, seed: 37 },
];

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Builds a 4-bar melody (64 sixteenth steps) from chord tones.
function makeMelody(st) {
  const r = rng(st.seed);
  const rhythm = st.style === 1
    ? [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 0]
    : [1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0];
  const notes = [];
  for (let bar = 0; bar < 4; bar++) {
    const [root, q] = st.prog[bar];
    const tones = q === 'm' ? [0, 3, 7, 10, 12, 15] : [0, 4, 7, 11, 12, 16];
    let idx = Math.floor(r() * 3) + 1;
    for (let s = 0; s < 16; s++) {
      if (rhythm[s] && !(bar === 3 && s > 8)) {
        idx = Math.max(0, Math.min(tones.length - 1, idx + Math.floor(r() * 3) - 1));
        const len = rhythm[s + 1] === 0 && rhythm[s + 2] === 0 ? 3 : 2;
        notes.push(st.key + 12 + root + tones[idx]);
        notes.push(len);
      } else {
        notes.push(null);
        notes.push(0);
      }
    }
  }
  return notes; // pairs: [note|null, lengthInSteps]
}

export class AudioSys {
  constructor() {
    this.ctx = null;
    this.musicOn = true;
    this.sfxOn = true;
    this.station = 0;
    this.playing = false;
    this.melodies = STATIONS.map(makeMelody);
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state !== 'running') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      // Lets iOS play audio even with the ring/silent switch on (Safari 16.4+).
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
    } catch (e) { /* ignore */ }
    const ctx = (this.ctx = new AC());
    // iOS unlock: play a silent buffer inside the user gesture.
    const b = ctx.createBuffer(1, 1, 22050);
    const s = ctx.createBufferSource();
    s.buffer = b;
    s.connect(ctx.destination);
    s.start(0);

    this.master = ctx.createGain();
    this.master.gain.value = 0.85;
    const comp = ctx.createDynamicsCompressor();
    this.master.connect(comp);
    comp.connect(ctx.destination);
    this.musicGain = ctx.createGain();
    this.musicGain.gain.value = this.musicOn ? 0.42 : 0;
    this.musicGain.connect(this.master);
    this.sfxGain = ctx.createGain();
    this.sfxGain.gain.value = this.sfxOn ? 1 : 0;
    this.sfxGain.connect(this.master);

    const len = ctx.sampleRate * 2;
    this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

    // Engine: two oscillators through a resonant low-pass.
    this.eng1 = ctx.createOscillator();
    this.eng1.type = 'sawtooth';
    this.eng2 = ctx.createOscillator();
    this.eng2.type = 'square';
    this.engFilter = ctx.createBiquadFilter();
    this.engFilter.type = 'lowpass';
    this.engFilter.frequency.value = 500;
    this.engFilter.Q.value = 3;
    this.engGain = ctx.createGain();
    this.engGain.gain.value = 0;
    const g2 = ctx.createGain();
    g2.gain.value = 0.6;
    this.eng1.connect(this.engFilter);
    this.eng2.connect(g2);
    g2.connect(this.engFilter);
    this.engFilter.connect(this.engGain);
    this.engGain.connect(this.sfxGain);
    this.eng1.start();
    this.eng2.start();

    this.skidGain = this.loopNoise('bandpass', 1700, 1.2);
    this.rumbleGain = this.loopNoise('lowpass', 220, 0.7);

    this.step = 0;
    this.nextTime = 0;
    setInterval(() => this.schedule(), 25);
  }

  loopNoise(type, freq, q) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.value = 0;
    src.connect(f);
    f.connect(g);
    g.connect(this.sfxGain);
    src.start();
    return g;
  }

  setMusic(on) {
    this.musicOn = on;
    if (this.ctx) this.musicGain.gain.setTargetAtTime(on ? 0.42 : 0, this.ctx.currentTime, 0.05);
  }

  setSfx(on) {
    this.sfxOn = on;
    if (this.ctx) this.sfxGain.gain.setTargetAtTime(on ? 1 : 0, this.ctx.currentTime, 0.05);
  }

  // rpm 0..1, throttle 0..1, on: engine audible
  engine(rpm, throttle, on) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const f = 42 + rpm * 150;
    this.eng1.frequency.setTargetAtTime(f, t, 0.04);
    this.eng2.frequency.setTargetAtTime(f * 0.5, t, 0.04);
    this.engFilter.frequency.setTargetAtTime(260 + rpm * 1300 + throttle * 500, t, 0.05);
    this.engGain.gain.setTargetAtTime(on ? 0.05 + throttle * 0.05 : 0, t, 0.08);
  }

  skid(v) {
    if (this.ctx) this.skidGain.gain.setTargetAtTime(v * 0.12, this.ctx.currentTime, 0.05);
  }

  rumble(v) {
    if (this.ctx) this.rumbleGain.gain.setTargetAtTime(v * 0.5, this.ctx.currentTime, 0.05);
  }

  stopLoops() {
    this.engine(0, 0, false);
    this.skid(0);
    this.rumble(0);
  }

  tone(freq, dur, type = 'square', vol = 0.15, when = 0, slideTo = 0, dest = null) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = Math.max(ctx.currentTime, when || ctx.currentTime);
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(dest || this.sfxGain);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  noiseHit(dur, vol, freq, type = 'lowpass', when = 0, dest = null) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = Math.max(ctx.currentTime, when || ctx.currentTime);
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(dest || this.sfxGain);
    src.start(t, Math.random());
    src.stop(t + dur + 0.02);
  }

  crash() {
    this.noiseHit(0.6, 0.7, 900);
    this.tone(120, 0.4, 'sine', 0.5, 0, 40);
  }
  swish() {
    this.noiseHit(0.22, 0.3, 1800, 'bandpass');
  }
  bump() {
    this.noiseHit(0.2, 0.4, 600);
    this.tone(90, 0.15, 'sine', 0.3, 0, 50);
  }
  beep(hi) {
    this.tone(hi ? 1320 : 660, hi ? 0.5 : 0.18, 'square', 0.12);
  }
  // A car horn: two reedy notes a third apart, with a quick attack and a short tail. A lorry's
  // air horn sits lower and brassier. vol 0..1 (fades with distance), pitch ~1 varies per car.
  horn(dur, vol, pitch = 1, truck = false) {
    if (!this.ctx || vol <= 0.01) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = (truck ? 700 : 1400) * pitch;
    f.Q.value = 0.9;
    // Peak level sits about level with the engine at full throttle: the car horn's reedy squares
    // land where the ear is keenest, so it gets a touch less than the lorry's lower blast.
    const peak = (truck ? 0.1 : 0.08) * vol;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.02);
    g.gain.setValueAtTime(peak, t + dur);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.08);
    f.connect(g);
    g.connect(this.sfxGain);
    for (const n of truck ? [185, 233, 277] : [415, 523]) {
      const o = ctx.createOscillator();
      o.type = truck ? 'sawtooth' : 'square';
      o.frequency.value = n * pitch;
      o.connect(f);
      o.start(t);
      o.stop(t + dur + 0.1);
    }
  }
  tick() {
    this.tone(1000, 0.06, 'square', 0.06);
  }
  click() {
    this.tone(880, 0.05, 'square', 0.06);
  }
  checkpoint() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [72, 76, 79, 84, 88].forEach((m, i) => this.tone(mtof(m), 0.25, 'square', 0.1, t + i * 0.07));
  }
  fanfare() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [[67, 0], [72, 0.15], [76, 0.3], [79, 0.45], [84, 0.6], [79, 0.9], [84, 1.05]].forEach(([m, d]) => {
      this.tone(mtof(m), 0.35, 'square', 0.1, t + d);
      this.tone(mtof(m - 12), 0.35, 'triangle', 0.12, t + d);
    });
  }

  // ---- music ----
  startMusic(station = this.station) {
    this.station = station;
    if (!this.ctx) return;
    this.playing = true;
    this.step = 0;
    this.nextTime = this.ctx.currentTime + 0.06;
  }
  stopMusic() {
    this.playing = false;
  }

  schedule() {
    if (!this.ctx || !this.playing || this.ctx.state !== 'running') return;
    const st = STATIONS[this.station];
    const stepDur = 60 / st.bpm / 4;
    if (this.nextTime < this.ctx.currentTime - 0.2) this.nextTime = this.ctx.currentTime + 0.05;
    while (this.nextTime < this.ctx.currentTime + 0.12) {
      this.playStep(st, this.step, this.nextTime, stepDur);
      this.nextTime += stepDur;
      this.step++;
    }
  }

  voice(type, freq, t, dur, vol, cutoff, attack = 0.005) {
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(cutoff, t);
    f.frequency.exponentialRampToValueAtTime(Math.max(120, cutoff * 0.3), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f);
    f.connect(g);
    g.connect(this.musicGain);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  playStep(st, step, t, sd) {
    const s16 = step % 16;
    const bar = Math.floor(step / 16) % 4;
    const phrase = Math.floor(step / 64) % 4;
    const [root, q] = st.prog[bar];
    const chord = q === 'm' ? [0, 3, 7] : [0, 4, 7];
    const base = st.key + root;
    const mg = this.musicGain;

    // drums
    const kick = st.style === 1 ? s16 === 0 || s16 === 10 : s16 % 4 === 0;
    if (kick) {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.frequency.setValueAtTime(150, t);
      o.frequency.exponentialRampToValueAtTime(40, t + 0.12);
      g.gain.setValueAtTime(0.9, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      o.connect(g);
      g.connect(mg);
      o.start(t);
      o.stop(t + 0.2);
    }
    if (s16 === 4 || s16 === 12) {
      this.noiseHit(0.16, 0.35, 1800, 'bandpass', t, mg);
      this.tone(190, 0.08, 'triangle', 0.25, t, 0, mg);
    }
    const hat = st.style === 2 ? s16 % 2 === 0 || s16 % 4 === 3 : s16 % 4 === 2;
    if (hat) this.noiseHit(0.04, 0.16, 7000, 'highpass', t, mg);

    // bass
    if (st.style === 0 && s16 % 2 === 0) this.voice('sawtooth', mtof(base - 12 + (s16 % 4 === 2 ? 12 : 0)), t, sd * 1.8, 0.22, 900);
    if (st.style === 1 && [0, 6, 8, 14].includes(s16)) this.voice('sawtooth', mtof(base - 12), t, sd * 3, 0.25, 700);
    if (st.style === 1 && s16 === 10) this.voice('sawtooth', mtof(base - 5), t, sd * 2, 0.2, 700);
    if (st.style === 2) this.voice('sawtooth', mtof(base - 12 + (s16 % 8 === 7 ? 7 : 0)), t, sd * 0.9, 0.2, 1100);

    // pad on bar start
    if (s16 === 0) {
      for (const c of chord) {
        this.voice('sawtooth', mtof(base + c) * 1.003, t, sd * 16, 0.035, 1400, 0.25);
        this.voice('sawtooth', mtof(base + c) * 0.997, t, sd * 16, 0.035, 1400, 0.25);
      }
    }

    // arpeggio
    const arpEvery = st.style === 1 ? 2 : 1;
    if (s16 % arpEvery === 0 && phrase !== 0) {
      const seq = [0, 1, 2, 1, 2, 3, 2, 1];
      const i = seq[(s16 / arpEvery) % seq.length];
      const note = base + 12 + (i === 3 ? 12 : chord[i]);
      this.voice('square', mtof(note), t, sd * 0.9, 0.05, 2600);
    }

    // lead melody on alternating phrases
    if (phrase === 1 || phrase === 3) {
      const mel = this.melodies[this.station];
      const idx = (step % 64) * 2;
      const n = mel[idx];
      if (n !== null) {
        this.voice('square', mtof(n), t, sd * mel[idx + 1], 0.07, 3200, 0.01);
        this.voice('triangle', mtof(n + 12), t, sd * mel[idx + 1], 0.04, 4000, 0.01);
      }
    }
  }
}
