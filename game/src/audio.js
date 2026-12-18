// Tiny WebAudio pocket synth — a bell for release, a deep thrum for the vault. No audio files.
let ac = null;
export function blip(kind) {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = kind === 'vault' ? 'sine' : 'triangle';
    o.frequency.value = kind === 'vault' ? 82 : kind === 'haul' ? 520 : 340;
    g.gain.setValueAtTime(0.08, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.35);
    o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.36);
  } catch { /* silence is also a deep-sea sound */ }
}
