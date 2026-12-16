// Short sounds made on the fly with Web Audio, so there are no sound files to load.

let audio: AudioContext | null = null
let lastTick = 0
let tickSound: AudioBuffer | null = null

/**
 * Browsers only let a page make sound after a tap or key press, so the first one
 * anywhere in the app switches sound on.
 */
function unlock() {
  audio ??= new AudioContext()
  if (audio.state === 'suspended') void audio.resume()
  if (audio.state === 'running') {
    for (const type of ['pointerdown', 'pointerup', 'touchend', 'keydown']) {
      document.removeEventListener(type, unlock, true)
    }
  }
}

for (const type of ['pointerdown', 'pointerup', 'touchend', 'keydown']) {
  document.addEventListener(type, unlock, true)
}

/** A soft tick, like a picker wheel passing a notch: a tiny, muffled tap. */
export function playTick() {
  if (!audio || audio.state !== 'running') return
  const now = audio.currentTime
  // A fast spin passes many notches at once; more than one tick per 30ms is just a buzz.
  if (now - lastTick < 0.03) return
  lastTick = now

  // 8ms of noise that fades in for a moment, then dies away, so it never starts with a hard edge.
  // Made once, then reused for every tick.
  if (!tickSound) {
    const length = Math.round(audio.sampleRate * 0.008)
    const fadeIn = Math.round(audio.sampleRate * 0.0008)
    tickSound = audio.createBuffer(1, length, audio.sampleRate)
    const samples = tickSound.getChannelData(0)
    for (let i = 0; i < length; i++) {
      const rise = i < fadeIn ? Math.sin(((i / fadeIn) * Math.PI) / 2) : 1
      samples[i] = (Math.random() * 2 - 1) * rise * (1 - i / length) ** 3
    }
  }

  const source = audio.createBufferSource()
  source.buffer = tickSound
  // Cuts the high, sharp part of the hiss, leaving a muffled tap like a fingertip on wood.
  const filter = audio.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 1400
  filter.Q.value = 0.5
  const volume = audio.createGain()
  volume.gain.value = 0.18
  source.connect(filter).connect(volume).connect(audio.destination)
  source.start(now)
}

/** A warm, quick three-note pluck going up, like a soft marimba, for when something is logged. */
export function playSuccess() {
  if (!audio || audio.state !== 'running') return
  const start = audio.currentTime + 0.02
  // A major chord played upward, one note right after another: G5, B5, D6.
  const notes = [
    { pitch: 783.99, at: 0, loudness: 0.09 },
    { pitch: 987.77, at: 0.07, loudness: 0.085 },
    { pitch: 1174.66, at: 0.14, loudness: 0.1 },
  ]
  for (const { pitch, at, loudness } of notes) {
    const when = start + at
    // Each note is a pure tone plus a faint, quickly fading overtone, which gives it the
    // wooden knock of a marimba bar instead of a plain beep.
    for (const [multiple, share, ring] of [
      [1, 1, 0.45],
      [4, 0.18, 0.06],
    ]) {
      const tone = audio.createOscillator()
      tone.type = 'sine'
      tone.frequency.value = pitch * multiple
      const volume = audio.createGain()
      volume.gain.setValueAtTime(0.0001, when)
      volume.gain.exponentialRampToValueAtTime(loudness * share, when + 0.008)
      volume.gain.exponentialRampToValueAtTime(0.0001, when + ring)
      tone.connect(volume).connect(audio.destination)
      tone.start(when)
      tone.stop(when + ring + 0.05)
    }
  }
}
