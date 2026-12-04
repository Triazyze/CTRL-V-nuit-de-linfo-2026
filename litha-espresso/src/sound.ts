export interface PourSound {
  start(): void;
  /** Arrête l'écoulement ; `ready` joue le « ding » de fin. */
  stop(ready?: boolean): void;
}

const VOLUME = 0.6;
const FADE_IN = 0.4;
const FADE_OUT = 0.35;

// Ambiance de machine à espresso générée en Web Audio, sans fichier :
// pompe vibrante + écoulement (bruit brun filtré) + bulles aléatoires.
export function createPourSound(): PourSound | null {
  const Ctx =
    typeof window !== 'undefined'
      ? window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      : undefined;
  if (!Ctx) return null;

  let ctx: AudioContext | null = null;
  let master: GainNode | null = null;
  let sources: AudioScheduledSourceNode[] = [];
  let bubbleTimer: ReturnType<typeof setTimeout> | undefined;

  function brownNoise(c: AudioContext): AudioBuffer {
    const buffer = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      data[i] = last * 3.5;
    }
    return buffer;
  }

  function pump(c: AudioContext, out: AudioNode): void {
    const osc = c.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 50;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 260;
    const gain = c.createGain();
    gain.gain.value = 0.05;
    // Trémolo : la vibration caractéristique de la pompe.
    const lfo = c.createOscillator();
    lfo.frequency.value = 9;
    const depth = c.createGain();
    depth.gain.value = 0.025;
    lfo.connect(depth).connect(gain.gain);
    osc.connect(filter).connect(gain).connect(out);
    sources.push(osc, lfo);
  }

  function flow(c: AudioContext, out: AudioNode): void {
    const noise = c.createBufferSource();
    noise.buffer = brownNoise(c);
    noise.loop = true;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 700;
    filter.Q.value = 1.2;
    // La tonalité de l'écoulement ondule lentement, comme un filet irrégulier.
    const lfo = c.createOscillator();
    lfo.frequency.value = 0.6;
    const depth = c.createGain();
    depth.gain.value = 250;
    lfo.connect(depth).connect(filter.frequency);
    const gain = c.createGain();
    gain.gain.value = 0.35;
    noise.connect(filter).connect(gain).connect(out);
    sources.push(noise, lfo);
  }

  function bubble(c: AudioContext, out: AudioNode): void {
    const t = c.currentTime;
    const osc = c.createOscillator();
    osc.type = 'sine';
    const f = 350 + Math.random() * 400;
    osc.frequency.setValueAtTime(f, t);
    osc.frequency.exponentialRampToValueAtTime(f * 2.2, t + 0.07);
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.05, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    osc.connect(gain).connect(out);
    osc.start(t);
    osc.stop(t + 0.1);
  }

  function scheduleBubbles(c: AudioContext, out: AudioNode): void {
    bubbleTimer = setTimeout(() => {
      bubble(c, out);
      scheduleBubbles(c, out);
    }, 120 + Math.random() * 450);
  }

  function ding(c: AudioContext): void {
    const t = c.currentTime;
    // Deux notes douces (mi puis la), façon « prêt » de machine.
    [659.25, 880].forEach((freq, i) => {
      const start = t + i * 0.14;
      const osc = c.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const gain = c.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.12, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.9);
      osc.connect(gain).connect(c.destination);
      osc.start(start);
      osc.stop(start + 1);
    });
  }

  return {
    start() {
      const c = new Ctx();
      ctx = c;
      master = c.createGain();
      master.gain.setValueAtTime(0.0001, c.currentTime);
      master.gain.exponentialRampToValueAtTime(VOLUME, c.currentTime + FADE_IN);
      master.connect(c.destination);
      pump(c, master);
      flow(c, master);
      sources.forEach((s) => s.start());
      scheduleBubbles(c, master);
    },
    stop(ready = false) {
      clearTimeout(bubbleTimer);
      const c = ctx;
      if (!c || !master) return;
      const t = c.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(master.gain.value, t);
      master.gain.exponentialRampToValueAtTime(0.0001, t + FADE_OUT);
      sources.forEach((s) => s.stop(t + FADE_OUT));
      if (ready) ding(c);
      sources = [];
      master = null;
      ctx = null;
      // Laisse le fondu et le « ding » se terminer avant de libérer l'audio.
      setTimeout(() => void c.close(), (ready ? 1300 : FADE_OUT * 1000 + 50));
    },
  };
}
