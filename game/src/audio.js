// Procedural WebAudio sounds only: no audio files, no network. Every sound
// is a short oscillator/noise envelope built at call time.
export function createAudio() {
  let ctx = null; let muted = false;
  function ensure() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return; const ac = ensure(); if (!ac) return;
    const o = ac.createOscillator(); const g = ac.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
    g.gain.setValueAtTime(vol || 0.12, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + dur);
  }
  function noise(dur, vol, low) {
    if (muted) return; const ac = ensure(); if (!ac) return;
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource(); src.buffer = buf;
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = low || 900;
    const g = ac.createGain(); g.gain.value = vol || 0.15;
    src.connect(f).connect(g).connect(ac.destination); src.start();
  }
  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
    chop() { noise(0.09, 0.2, 700); tone(180, 0.08, 'triangle', 0.1, 90); },
    pickup() { tone(660, 0.09, 'sine', 0.12, 990); },
    eat() { tone(320, 0.12, 'sine', 0.12, 520); tone(520, 0.1, 'sine', 0.08, 700); },
    build() { tone(220, 0.12, 'square', 0.07, 330); tone(330, 0.14, 'square', 0.06, 440); noise(0.12, 0.1, 500); },
    fire() { noise(0.35, 0.08, 400); tone(140, 0.3, 'sawtooth', 0.04, 90); },
    hurt() { tone(160, 0.22, 'sawtooth', 0.14, 70); noise(0.15, 0.14, 500); },
    swing() { noise(0.08, 0.1, 1600); },
    wolfDie() { tone(300, 0.3, 'sawtooth', 0.1, 60); },
    growl() { tone(85, 0.5, 'sawtooth', 0.09, 55); tone(110, 0.4, 'square', 0.04, 70); },
    dawn() { tone(392, 0.18, 'sine', 0.1); setTimeout(() => tone(523, 0.22, 'sine', 0.1), 140); setTimeout(() => tone(659, 0.3, 'sine', 0.1), 300); },
    dusk() { tone(330, 0.25, 'sine', 0.1, 220); setTimeout(() => tone(220, 0.35, 'sine', 0.09, 165), 180); },
    win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.11), i * 160)); },
    lose() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'triangle', 0.1), i * 180)); },
  };
}
