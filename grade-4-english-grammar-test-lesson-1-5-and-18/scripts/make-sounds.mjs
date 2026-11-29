// Generates two original, short sound effects as WAV files (no third-party audio).
// Run with: node scripts/make-sounds.mjs
import { writeFileSync, mkdirSync } from "node:fs";

const RATE = 22050;

function note(freq, start, dur, vol, samples) {
  const from = Math.floor(start * RATE);
  const len = Math.floor(dur * RATE);
  for (let i = 0; i < len; i++) {
    const t = i / RATE;
    const attack = Math.min(1, t / 0.012);
    const release = Math.pow(1 - i / len, 1.6);
    const env = attack * release;
    // soft bell: fundamental + gentle octave + fifth
    const s =
      Math.sin(2 * Math.PI * freq * t) * 0.7 +
      Math.sin(2 * Math.PI * freq * 2 * t) * 0.2 +
      Math.sin(2 * Math.PI * freq * 3 * t) * 0.08;
    if (from + i < samples.length) samples[from + i] += s * env * vol;
  }
}

function toWav(samples) {
  const data = Buffer.alloc(samples.length * 2);
  let peak = 0;
  for (const s of samples) peak = Math.max(peak, Math.abs(s));
  const gain = peak > 0 ? 0.85 / peak : 1;
  samples.forEach((s, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s * gain)) * 32767), i * 2));
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(RATE, 24);
  header.writeUInt32LE(RATE * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(data.length, 40);
  return Buffer.concat([header, data]);
}

// Start: quick cheerful rising notes (G4 C5 E5 G5)
const start = new Float32Array(Math.floor(RATE * 0.9));
[
  [392.0, 0.0],
  [523.25, 0.12],
  [659.25, 0.24],
  [783.99, 0.36],
].forEach(([f, t]) => note(f, t, 0.45, 0.6, start));

// Submit: gentle finishing melody (E5 D5 G5 C6) + warm chord
const submit = new Float32Array(Math.floor(RATE * 1.4));
[
  [659.25, 0.0, 0.3],
  [587.33, 0.16, 0.3],
  [783.99, 0.32, 0.4],
  [1046.5, 0.5, 0.8],
].forEach(([f, t, d]) => note(f, t, d, 0.55, submit));
[523.25, 659.25, 783.99].forEach((f) => note(f, 0.5, 0.85, 0.22, submit));

mkdirSync("src/assets/sounds", { recursive: true });
writeFileSync("src/assets/sounds/start.wav", toWav(start));
writeFileSync("src/assets/sounds/submit.wav", toWav(submit));
console.log("Sounds written.");
