import type { Stereo } from "./types.ts";

/** Encode samples as a 16-bit PCM WAV file: a mono Float32Array, or a Stereo render. */
export function wav(audio: Float32Array | Stereo, sampleRate = 44100): Uint8Array<ArrayBuffer> {
  const chans = audio instanceof Float32Array ? [audio] : [audio.left, audio.right],
    sr = audio instanceof Float32Array ? sampleRate : audio.sampleRate,
    ch = chans.length,
    n = chans[0].length,
    bytes = n * ch * 2,
    b = new ArrayBuffer(44 + bytes),
    v = new DataView(b);
  const str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, "RIFF");
  v.setUint32(4, 36 + bytes, true);
  str(8, "WAVE");
  str(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, ch, true);
  v.setUint32(24, sr, true);
  v.setUint32(28, sr * ch * 2, true);
  v.setUint16(32, ch * 2, true);
  v.setUint16(34, 16, true);
  str(36, "data");
  v.setUint32(40, bytes, true);
  const pcm = new Int16Array(b, 44);
  for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) pcm[i * ch + c] = Math.round(Math.max(-1, Math.min(1, chans[c][i])) * 32767);
  return new Uint8Array(b);
}
