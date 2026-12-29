import { timing } from './timing';

// Quiet cardboard, tape and paper sounds, made in the browser so there is nothing to download.
const volume = 0.16;
let audio: AudioContext | undefined;

function noise(context: AudioContext, seconds: number, shape: (t: number) => number) {
  const buffer = context.createBuffer(1, Math.ceil(seconds * context.sampleRate), context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * shape(i / data.length);
  const source = context.createBufferSource();
  source.buffer = buffer;
  return source;
}

function send(context: AudioContext, source: AudioNode, type: BiquadFilterType, frequency: number, q: number, gain: number) {
  const filter = new BiquadFilterNode(context, { type, frequency, Q: q });
  const level = new GainNode(context, { gain: gain * volume });
  source.connect(filter).connect(level).connect(context.destination);
}

export type Sound = 'tape' | 'flap' | 'paper';

/** Starting audio can freeze the page for a moment, so do it early; it stays silent until the first click. */
export function prepareSound() {
  audio ??= new AudioContext();
}

/** Call from a click, so the browser allows sound. */
export function wakeSound() {
  prepareSound();
  void audio?.resume();
}

export function play(sound: Sound) {
  if (!audio) return;
  const context = audio;
  if (sound === 'tape') {
    // many tiny rips that speed up along the strip
    let rip = 0;
    const source = noise(context, timing.tapeLasts + 0.05, (t) => {
      if (Math.random() < 0.004 + t * 0.006) rip = 0.5 + Math.random() * 0.5;
      rip *= 0.9965;
      return (0.18 + rip) * Math.min(1, t * 12) * Math.min(1, (1 - t) * 8);
    });
    send(context, source, 'bandpass', 3200, 0.8, 0.9);
    send(context, source, 'bandpass', 1100, 1.2, 0.5);
    source.start();
  } else if (sound === 'paper') {
    // one sheet sliding over another
    const slide = noise(context, 0.3, (t) => Math.sin(Math.PI * t ** 0.6) ** 2 * (0.75 + 0.25 * Math.sin(t * 60)));
    send(context, slide, 'bandpass', 2300 + Math.random() * 700, 0.6, 0.3);
    slide.start();
  } else {
    // a soft thump of board, then the paper brushing past
    const thump = noise(context, 0.22, (t) => Math.exp(-t * 9));
    send(context, thump, 'lowpass', 210 + Math.random() * 60, 1.1, 2.6);
    thump.start();
    const brush = noise(context, 0.38, (t) => Math.sin(Math.PI * t) ** 2);
    send(context, brush, 'bandpass', 850 + Math.random() * 250, 0.7, 0.35);
    brush.start();
  }
}
