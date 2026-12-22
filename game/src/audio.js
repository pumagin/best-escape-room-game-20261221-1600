// audio.js — every sound is synthesized with WebAudio; no audio files.
// Rain on the window runs underneath, a harbour bell tolls now and then,
// and each lock answers a click with its own weight of metal.

let ctx = null;
let master = null;
let rainGain = null;
let muted = false;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === "suspended") ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.9;
  master.connect(ctx.destination);
  startRain();
  scheduleHarbourBell();
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.9;
}

function noiseBuffer(seconds) {
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

function startRain() {
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer(3);
  source.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;
  rainGain = ctx.createGain();
  rainGain.gain.value = 0.035;
  source.connect(filter).connect(rainGain).connect(master);
  source.start();
  // slow swells, like gusts against the glass
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.014;
  lfo.connect(lfoGain).connect(rainGain.gain);
  lfo.start();
}

function scheduleHarbourBell() {
  const toll = () => {
    if (!muted) tone(196, 2.8, 0.05, "sine", 0.01);
    setTimeout(toll, 26000 + Math.random() * 30000);
  };
  setTimeout(toll, 14000);
}

function tone(freq, seconds, volume, type = "sine", attack = 0.005, slideTo = null) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const t = ctx.currentTime;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + seconds);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(volume, t + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  osc.connect(gain).connect(master);
  osc.start(t);
  osc.stop(t + seconds + 0.05);
}

function noiseBurst(seconds, volume, filterType, filterFreq) {
  if (!ctx) return;
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer(seconds);
  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.value = filterFreq;
  const gain = ctx.createGain();
  const t = ctx.currentTime;
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  source.connect(filter).connect(gain).connect(master);
  source.start(t);
}

export const sfx = {
  tick()        { tone(1400, 0.05, 0.05, "square"); },
  pickUp()      { tone(660, 0.12, 0.08, "triangle"); tone(990, 0.16, 0.06, "triangle"); },
  paper()       { noiseBurst(0.35, 0.12, "highpass", 1800); },
  slice()       { noiseBurst(0.22, 0.1, "bandpass", 3200); },
  clink()       { tone(2350, 0.18, 0.07, "sine"); tone(3120, 0.12, 0.05, "sine"); },
  keyTurn()     { noiseBurst(0.08, 0.12, "bandpass", 900); setTimeout(() => tone(420, 0.14, 0.09, "square"), 90); },
  drawer()      { noiseBurst(0.45, 0.08, "lowpass", 500); },
  padlock()     { tone(880, 0.2, 0.1, "square"); setTimeout(() => sfx.clink(), 110); },
  chainDrop()   { for (let i = 0; i < 5; i++) setTimeout(() => sfx.clink(), i * 70); },
  keypadBeep(d) { tone(620 + Number(d) * 45, 0.11, 0.07, "sine"); },
  buzz()        { tone(150, 0.32, 0.1, "sawtooth"); },
  deadbolt()    { noiseBurst(0.1, 0.16, "lowpass", 700); setTimeout(() => tone(240, 0.2, 0.12, "square"), 120); },
  ratchet()     { noiseBurst(0.05, 0.14, "bandpass", 2400); tone(180, 0.07, 0.06, "square"); },
  heavyClunk()  { tone(92, 0.4, 0.16, "sine", 0.002, 55); noiseBurst(0.12, 0.1, "lowpass", 400); },
  ringOpens()   { [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.7, 0.08, "triangle"), i * 130)); },
  kettle()      { tone(1560, 0.9, 0.035, "sine", 0.25, 1760); },
  creak()       { tone(130, 1.1, 0.07, "sawtooth", 0.2, 84); noiseBurst(0.8, 0.03, "bandpass", 600); },
  dawn()        { [392, 523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 1.6, 0.07, "triangle"), i * 220)); },
};
