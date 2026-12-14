/**
 * Generates real playable WAV Blob URLs in-browser for demo tracks and sample voice messages
 * so that HTML5 <audio> playback, seeking, speed, volume, and downloads work 100% offline.
 */
function encodeWav(samples: Float32Array, sampleRate: number): Blob {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM
  view.setUint16(20, 1, true); // Linear quantization
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, samples.length * 2, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

const cachedUrls = new Map<string, string>();

export function createSynthTrackUrl(
  key: string,
  frequencies: number[],
  durationSeconds = 24
): string {
  const existing = cachedUrls.get(key);
  if (existing) return existing;

  const sampleRate = 22050;
  const totalSamples = sampleRate * durationSeconds;
  const samples = new Float32Array(totalSamples);
  const chordLen = Math.floor(totalSamples / frequencies.length);

  for (let i = 0; i < totalSamples; i++) {
    const t = i / sampleRate;
    const chordIndex = Math.min(Math.floor(i / chordLen), frequencies.length - 1);
    const baseFreq = frequencies[chordIndex];
    const localPos = (i % chordLen) / chordLen;

    // Smooth envelope per chord
    const env = Math.sin(Math.PI * localPos) * 0.85 + 0.15;
    // Warm pad + subtle arpeggio
    const arpFreq = baseFreq * (Math.floor(t * 4) % 2 === 0 ? 1 : 1.5);
    const wave =
      0.22 * Math.sin(2 * Math.PI * baseFreq * t) +
      0.14 * Math.sin(2 * Math.PI * (baseFreq * 1.25) * t) +
      0.1 * Math.sin(2 * Math.PI * (baseFreq * 1.5) * t) +
      0.08 * Math.sin(2 * Math.PI * arpFreq * t) * Math.exp(-((t * 4) % 1) * 3);

    // Fade in/out at edges
    const edgeFade = Math.min(1, t * 2, (durationSeconds - t) * 2);
    samples[i] = wave * env * edgeFade;
  }

  const blob = encodeWav(samples, sampleRate);
  const url = URL.createObjectURL(blob);
  cachedUrls.set(key, url);
  return url;
}

export function generateWaveform(bars = 36, seed = 1): number[] {
  const result: number[] = [];
  let x = seed * 9301 + 49297;
  for (let i = 0; i < bars; i++) {
    x = (x * 9301 + 49297) % 233280;
    const val = 0.2 + (x / 233280) * 0.8;
    result.push(Number(val.toFixed(2)));
  }
  return result;
}
