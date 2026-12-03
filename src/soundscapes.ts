import type { SoundTrack } from './data/sound'

const rate = 12000
const tau = Math.PI * 2

function noiseTable(length: number, seed: number) {
  return Float32Array.from({ length }, () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 2147483648 - 1
  })
}

function periodicNoise(table: Float32Array, position: number) {
  const phase = position * table.length
  const i = Math.floor(phase)
  const fraction = phase - i
  const smooth = fraction * fraction * (3 - 2 * fraction)
  return table[i] * (1 - smooth) + table[(i + 1) % table.length] * smooth
}

function pulse(t: number, start: number, duration: number) {
  const progress = (t - start) / duration
  if (progress <= 0 || progress >= 1) return 0
  return Math.sin(Math.PI * progress) ** 2
}

type Note = [start: number, frequency: number, duration: number, level: number]

const piano: Note[] = [
  [0.5, 146.83, 2.8, .065], [2, 220, 2.8, .048], [4, 261.63, 2.5, .047],
  [6.8, 130.81, 3.2, .06], [8, 196, 2.6, .045], [10.5, 174.61, 3.4, .04],
]
const overture: Note[] = [
  [0, 98, 6, .07], [0.7, 146.83, 6, .048], [2.4, 196, 4.8, .034],
  [6, 87.31, 7, .07], [6.6, 130.81, 6, .046], [8.6, 174.61, 5, .033],
]
const counter: Note[] = [
  [0, 98, 7, .046], [1.4, 146.83, 6.4, .035], [4.1, 196, 6, .041],
  [6.4, 110, 8, .055], [7, 164.81, 8, .046], [8.6, 220, 7.4, .043],
  [11.2, 293.66, 6.4, .03], [14, 146.83, 5.2, .034], [15.3, 196, 4.7, .022],
]

function renderMusic(samples: Float32Array, duration: number, notes: Note[], plucked: boolean) {
  for (const [start, frequency, length, level] of notes) {
    for (let i = Math.floor(start * rate); i < Math.min(samples.length, Math.ceil((start + length) * rate)); i++) {
      const t = i / rate - start
      if (t <= 0 || t >= length) continue
      const phase = tau * t * frequency
      const warm = Math.sin(phase) + .22 * Math.sin(phase * 2) + .07 * Math.sin(phase * 3)
      const envelope = plucked
        ? Math.min(1, t / .035) * Math.exp(-t * 1.65) * Math.min(1, (length - t) * 2)
        : pulse(t, 0, length) * (1 + .04 * Math.sin(t * tau * 3))
      const loopEdge = Math.min(1, (duration - i / rate) * 2)
      samples[i] += level * envelope * warm * loopEdge
    }
  }
}

function paperClick(t: number, at: number) {
  return pulse(t, at, .073) + pulse(t, at + .095, .061) * .63
}

function renderEffects(samples: Float32Array, duration: number, track: SoundTrack) {
  const rumble = noiseTable(duration * 55, 87)
  const grain = noiseTable(duration * 1400, 651)
  for (let i = 0; i < samples.length; i++) {
    const t = i / rate
    const loop = i / samples.length
    const low = periodicNoise(rumble, loop)
    const dry = periodicNoise(grain, loop)
    switch (track) {
      case 'street':
        samples[i] = low * .023 + Math.sin(t * tau * 52) * .013
        break
      case 'winter':
        samples[i] = low * .017 + Math.sin(t * tau * 42) * .009
        break
      case 'radio': {
        const paper = paperClick(t, 1.7) + paperClick(t, 6.1) + paperClick(t, 10.1)
        samples[i] = dry * (.008 + paper * .049) + Math.sin(t * tau * 154) * .004
        break
      }
      case 'clock': {
        const paper = paperClick(t, 2.6) + paperClick(t, 9.2)
        samples[i] = dry * paper * .046 + pulse(t % 1, .11, .070) * (low + Math.sin(t * tau * 207)) * .032
        break
      }
      case 'machines':
        samples[i] = low * .025 + Math.sin(t * tau * 48) * .025 + pulse(t % 2, .45, .11) * (dry + Math.sin(t * tau * 308)) * .028
        break
      case 'underground': {
        const step = pulse(t, 2.1, .18) + pulse(t, 2.75, .18) + pulse(t, 7.3, .18) + pulse(t, 8, .18)
        const echo = pulse(t, 2.44, .22) + pulse(t, 3.09, .22) + pulse(t, 7.64, .22) + pulse(t, 8.34, .22)
        samples[i] = low * (.016 + step * .11 + echo * .042) + Math.sin(t * tau * 36) * .027
        break
      }
      case 'pages': {
        const paper = paperClick(t, 1.8) + paperClick(t, 5.4) + paperClick(t, 10.25)
        samples[i] = dry * paper * .077
        break
      }
    }
  }
}

export function createTrack(context: AudioContext, track: SoundTrack) {
  const duration = track === 'counter' ? 20 : track === 'intro' || track === 'piano' ? 14 : 12
  const buffer = context.createBuffer(1, duration * rate, rate)
  const samples = buffer.getChannelData(0)
  switch (track) {
    case 'piano': renderMusic(samples, duration, piano, true); break
    case 'intro': renderMusic(samples, duration, overture, false); break
    case 'counter': renderMusic(samples, duration, counter, false); break
    default: renderEffects(samples, duration, track)
  }
  return buffer
}
