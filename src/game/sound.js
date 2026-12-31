// Cozy pastel Web Audio synthesizer (no external audio files needed)
class CozySoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.bgmTimer = null;
    this.bgmStep = 0;
    this.bgmPlaying = false;
  }

  ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setEnabled(val) {
    this.enabled = !!val;
    if (!this.enabled) {
      this.stopBgm();
    } else {
      this.ensureContext();
      this.startBgm();
    }
  }

  toggle() {
    this.setEnabled(!this.enabled);
    return this.enabled;
  }

  playTone(freq, duration = 0.14, type = 'sine', volume = 0.12, delay = 0, slideTo = null) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playPop(pitch = 1) {
    this.playTone(460 * pitch, 0.09, 'sine', 0.13, 0, 680 * pitch);
  }

  playPour() {
    // Gentle bubbly pouring notes
    [392, 440, 523, 587].forEach((f, i) => {
      this.playTone(f, 0.09, 'triangle', 0.07, i * 0.055, f * 1.12);
    });
  }

  playSizzle() {
    // Soft cozy warm bake/sizzle shimmer
    const ctx = this.ensureContext();
    if (!ctx) return;
    const bufferSize = Math.floor(ctx.sampleRate * 0.25);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.45));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2600;
    const gain = ctx.createGain();
    gain.gain.value = 0.04;
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
  }

  playTing() {
    // Sweet bakery bell ting!
    this.playTone(1046.5, 0.28, 'sine', 0.12, 0);
    this.playTone(1567.98, 0.32, 'triangle', 0.07, 0.04);
  }

  playServe(combo = 1) {
    const semitoneShift = Math.min(combo - 1, 7);
    const mult = Math.pow(2, semitoneShift / 12);
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n * mult, 0.18, 'triangle', 0.11, idx * 0.055);
    });
  }

  playSoftError() {
    this.playTone(300, 0.12, 'sine', 0.09, 0, 220);
  }

  playBubbleDrop(step = 0) {
    // Plop! sound when dropping tapioca pearls
    const base = 340 + step * 55;
    this.playTone(base, 0.08, 'sine', 0.14, 0, base * 1.65);
  }

  playPourTick(level = 0.5) {
    // Rising liquid glug pitch as cup fills
    const f = 320 + level * 360;
    this.playTone(f, 0.06, 'sine', 0.06, 0, f * 1.12);
  }

  playShake() {
    this.playTone(620, 0.06, 'triangle', 0.08, 0, 820);
  }

  playWhisk() {
    this.playTone(420 + Math.random() * 140, 0.07, 'triangle', 0.065, 0, 580);
  }

  playFlip() {
    // Fun upward whoosh when flipping pancake
    this.playTone(320, 0.18, 'sine', 0.12, 0, 880);
    this.playTone(760, 0.12, 'triangle', 0.09, 0.16, 520);
  }

  playSquirt(step = 0) {
    // Cute piping frosting / cream squeeze
    const f = 500 + step * 75;
    this.playTone(f, 0.1, 'sine', 0.11, 0, f * 1.25);
  }

  playPerfect() {
    [659.25, 880, 1046.5, 1318.5].forEach((n, i) => {
      this.playTone(n, 0.18, 'triangle', 0.11, i * 0.045);
    });
  }

  playBuy() {
    [587.33, 783.99, 987.77, 1174.66].forEach((n, i) => {
      this.playTone(n, 0.16, 'sine', 0.11, i * 0.05);
    });
  }

  playDayComplete(stars = 3) {
    const melody = stars >= 2
      ? [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5]
      : [440, 523.25, 659.25, 783.99];
    melody.forEach((n, i) => {
      this.playTone(n, 0.26, 'triangle', 0.12, i * 0.11);
    });
  }

  startBgm() {
    if (!this.enabled || this.bgmPlaying) return;
    this.bgmPlaying = true;
    // Gentle pastel music-box pentatonic loop (C major / F major cozy vibe)
    const melody = [
      523.25, 659.25, 783.99, 659.25,
      587.33, 698.46, 880.0,  698.46,
      523.25, 659.25, 783.99, 1046.5,
      880.0,  783.99, 659.25, 587.33
    ];
    const bass = [261.63, 261.63, 293.66, 293.66, 261.63, 261.63, 220.0, 196.0];

    const tick = () => {
      if (!this.enabled || !this.bgmPlaying) return;
      if (this.ctx && this.ctx.state === 'running') {
        const note = melody[this.bgmStep % melody.length];
        this.playTone(note, 0.36, 'sine', 0.032, 0);
        if (this.bgmStep % 2 === 0) {
          const b = bass[Math.floor(this.bgmStep / 2) % bass.length];
          this.playTone(b, 0.55, 'triangle', 0.022, 0);
        }
        this.bgmStep++;
      }
      this.bgmTimer = setTimeout(tick, 420);
    };
    tick();
  }

  stopBgm() {
    this.bgmPlaying = false;
    if (this.bgmTimer) {
      clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
  }
}

export const sound = new CozySoundEngine();
