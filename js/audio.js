/* こえ（よみあげ）と こうかおん */

const Voice = {
  enabled: true,
  jp: null,

  init() {
    if (!('speechSynthesis' in window)) return;
    const pick = () => {
      const vs = speechSynthesis.getVoices();
      this.jp = vs.find(v => v.lang === 'ja-JP') || vs.find(v => v.lang && v.lang.startsWith('ja')) || null;
    };
    pick();
    speechSynthesis.onvoiceschanged = pick;
  },

  // キャラクターごとの こえ（たかさ・はやさ）
  VOICES: {
    bear: { pitch: 1.15, rate: 0.95 },  // クマせんせい
    clerk: { pitch: 1.5, rate: 1.0 },   // てんいんさん
    passer: { pitch: 0.7, rate: 1.15 }, // とおりかかった ひと
  },
  speak(text, opts = {}) {
    if (!this.enabled || !text || !('speechSynthesis' in window)) return;
    // えもじ・きごうは よまない
    const clean = text
      .replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\uFE0F\u200D]/gu, '')
      .replace(/[「」]/g, '')
      .replace(/\n/g, '。');
    const v = this.VOICES[opts.who || 'bear'] || this.VOICES.bear;
    try {
      if (!opts.queue) speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = 'ja-JP';
      if (this.jp) u.voice = this.jp;
      u.rate = v.rate;
      u.pitch = v.pitch;
      speechSynthesis.speak(u);
    } catch (e) { /* よみあげが つかえない かんきょう */ }
  },

  stop() {
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  },
};

const Sfx = {
  on: true,
  ctx: null,

  ensure() {
    if (!this.ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (C) this.ctx = new C();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },

  tone(freq, dur = 0.15, type = 'sine', vol = 0.2, when = 0, slide = null) {
    if (!this.on) return;
    const c = this.ensure();
    if (!c) return;
    const t = c.currentTime + when;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.05);
  },

  noise(dur = 0.4, vol = 0.25, freq = 900) {
    if (!this.on) return;
    const c = this.ensure();
    if (!c) return;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
    const src = c.createBufferSource();
    src.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = freq;
    f.Q.value = 0.7;
    const g = c.createGain();
    g.gain.value = vol;
    src.connect(f).connect(g).connect(c.destination);
    src.start();
  },

  click()   { this.tone(1100, 0.04, 'square', 0.04); },
  pop()     { this.tone(600, 0.12, 'sine', 0.25, 0, 950); },
  good()    { [523, 659, 784].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.2, i * 0.09)); },
  oops()    { this.tone(360, 0.28, 'sine', 0.18, 0, 230); },
  fanfare() {
    [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.22, i * 0.12));
    this.tone(1047, 0.7, 'triangle', 0.2, 0.5);
    this.tone(784, 0.7, 'triangle', 0.12, 0.5);
  },
  whoosh()  { this.tone(900, 0.35, 'sawtooth', 0.05, 0, 180); this.noise(0.35, 0.12, 1800); },
  splash()  { this.noise(0.5, 0.35, 700); },
  nibble()  { this.tone(820, 0.07, 'sine', 0.15); },
  sink()    { this.tone(420, 0.35, 'sine', 0.22, 0, 140); },
  reel()    { this.tone(1500, 0.03, 'square', 0.035); this.tone(1300, 0.03, 'square', 0.035, 0.05); },
  strain()  { this.tone(180, 0.12, 'sawtooth', 0.08); },
};

// もっと こうかおん
Object.assign(Sfx, {
  rare() { [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.2, 0.9 + i * 0.1)); },
  coin() { this.tone(988, 0.08, 'square', 0.08); this.tone(1319, 0.18, 'square', 0.08, 0.08); },
  thunder() { this.noise(1.6, 0.6, 120); this.noise(0.4, 0.4, 900); },
  gull() { this.tone(1500, 0.18, 'sine', 0.06, 0, 1100); this.tone(1400, 0.22, 'sine', 0.05, 0.25, 1000); },
  wave() { this.noise(1.2, 0.18, 500); },
});

/* BGM と まわりの おと（おとの ファイルは つかわず、その ばで つくる）
   メロディ と ベースを くりかえす。null は やすみ */
const Bgm = {
  on: true,
  want: null,   // ならしたい きょく
  cur: null,
  timer: null,
  step: 0,
  nextT: 0,
  master: null,
  amb: {},      // なみ・あめ

  TRACKS: {
    title:  { bpm: 112, wave: 'triangle', vol: 0.07, mel: [72, 76, 79, 84, 81, 79, 76, 79, 77, 81, 84, 81, 79, 76, 74, 76], bass: [48, null, 55, null, 53, null, 55, null, 50, null, 57, null, 55, null, 52, null] },
    shop:   { bpm: 120, wave: 'square', vol: 0.035, mel: [79, null, 76, 79, 81, null, 79, null, 77, null, 74, 77, 76, null, 72, null], bass: [48, null, 52, null, 53, null, 55, null, 50, null, 53, null, 55, null, 48, null] },
    travel: { bpm: 132, wave: 'triangle', vol: 0.07, mel: [72, 74, 76, 79, 76, 74, 72, null, 74, 76, 79, 81, 79, 76, 74, null], bass: [48, 55, 48, 55, 50, 57, 50, 57, 53, 60, 53, 60, 55, 62, 55, 62] },
    sea:    { bpm: 84, wave: 'sine', vol: 0.07, mel: [76, null, null, 79, null, null, 81, null, 79, null, null, 76, null, null, 74, null], bass: [48, null, null, null, 53, null, null, null, 55, null, null, null, 52, null, null, null] },
    night:  { bpm: 72, wave: 'sine', vol: 0.06, mel: [69, null, null, 72, null, null, 76, null, 74, null, null, 72, null, null, 69, null], bass: [45, null, null, null, 41, null, null, null, 43, null, null, null, 40, null, null, null] },
    home:   { bpm: 100, wave: 'triangle', vol: 0.06, mel: [76, 79, 81, 79, 76, null, 72, null, 74, 76, 79, 76, 74, null, 72, null], bass: [48, null, 55, null, 53, null, 48, null, 50, null, 55, null, 43, null, 48, null] },
    fight:  { bpm: 150, wave: 'square', vol: 0.03, mel: [69, 72, 69, 72, 74, 72, 69, 67, 69, 72, 76, 74, 72, 69, 67, 69], bass: [45, 45, 45, 45, 43, 43, 43, 43, 41, 41, 41, 41, 43, 43, 43, 43] },
  },

  ctx() { return Sfx.ensure(); },
  out() {
    const c = this.ctx();
    if (!c) return null;
    if (!this.master) { this.master = c.createGain(); this.master.connect(c.destination); }
    this.master.gain.value = this.on && Sfx.on ? 1 : 0;
    return this.master;
  },
  play(name) {
    this.want = name;
    if (!Sfx.ctx) return; // さいしょに タッチされるまで まつ
    if (this.cur === name) return;
    this.cur = name;
    this.step = 0;
    this.nextT = Sfx.ctx.currentTime + 0.05;
    if (!this.timer) this.timer = setInterval(() => this.tick(), 60);
  },
  resume() { if (this.want && this.cur !== this.want) this.play(this.want); this.out(); },
  setOn(v) { this.on = v; this.out(); },
  note(midi, t, dur, wave, vol) {
    const c = Sfx.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = wave;
    o.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.out());
    o.start(t);
    o.stop(t + dur + 0.05);
  },
  tick() {
    const c = Sfx.ctx;
    const tr = this.TRACKS[this.cur];
    if (!c || !tr) return;
    const stepDur = 60 / tr.bpm / 2;
    while (this.nextT < c.currentTime + 0.25) {
      const i = this.step % 16;
      if (tr.mel[i] != null) this.note(tr.mel[i], this.nextT, stepDur * 1.6, tr.wave, tr.vol);
      if (tr.bass[i] != null) this.note(tr.bass[i], this.nextT, stepDur * 1.8, 'triangle', tr.vol * 0.9);
      this.step++;
      this.nextT += stepDur;
    }
  },
  stop() { this.cur = null; this.want = null; },

  // なみ・あめの おと（ノイズを ずっと ながす）
  ambient(kind, on) {
    const c = this.ctx();
    if (!c) return;
    let a = this.amb[kind];
    if (!on) { if (a) { a.g.gain.setTargetAtTime(0, c.currentTime, 0.3); } return; }
    if (!a) {
      const len = c.sampleRate * 2, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
      const f = c.createBiquadFilter();
      const g = c.createGain(); g.gain.value = 0;
      if (kind === 'waves') {
        f.type = 'lowpass'; f.frequency.value = 500;
        // なみの ざざー（おおきく ちいさく）
        const lfo = c.createOscillator(), lg = c.createGain();
        lfo.frequency.value = 0.12; lg.gain.value = 0.03;
        lfo.connect(lg).connect(g.gain); lfo.start();
      } else {
        f.type = 'highpass'; f.frequency.value = 2500;
      }
      src.connect(f).connect(g).connect(this.out());
      src.start();
      this.amb[kind] = a = { g };
    }
    a.g.gain.setTargetAtTime(kind === 'waves' ? 0.05 : 0.06, c.currentTime, 0.5);
  },
  ambientOff() { Object.keys(this.amb).forEach(k => this.ambient(k, false)); },
};
