// All voices are generated locally. No sound until a deliberate gesture.
export function createPlayer() {
  let context: AudioContext | undefined
  let voice: AudioBufferSourceNode | null = null
  let enabled = false,
    started = 0,
    elapsed = 0,
    track = -1
  const compositions = [
    {
      title: 'Star Ferry',
      beat: 0.41,
      chords: [
        [50, 57, 61, 64],
        [45, 52, 56, 59],
        [47, 54, 57, 62],
        [43, 50, 54, 57],
      ],
      pattern: [1, 3, 2, -1, 1, 0, 1, 2],
    },
    {
      title: 'Neon Rain',
      beat: 0.295,
      chords: [
        [48, 55, 58, 63],
        [44, 51, 55, 60],
        [46, 53, 58, 62],
        [43, 50, 53, 58],
      ],
      pattern: [3, 1, 2, 0, -1, 2, 1, 3],
    },
    {
      title: 'Peak Tram',
      beat: 0.52,
      chords: [
        [41, 48, 55, 57],
        [45, 52, 55, 60],
        [43, 50, 53, 57],
        [48, 55, 59, 62],
      ],
      pattern: [2, -1, 0, 1, 3, -1, 2, 1],
    },
  ]

  async function unlock() {
    context ??= new AudioContext()
    if (context.state === 'suspended') await context.resume()
    return context
  }

  let clickGeneration = 0

  async function click(strong = false) {
    if (!enabled) return
    clickGeneration += 1
    const version = clickGeneration

    try {
      const ctx = await unlock()
      if (version !== clickGeneration) return
      const now = ctx.currentTime
      for (const f of strong ? [460, 184] : [1100, 730]) {
        const osc = ctx.createOscillator(),
          v = ctx.createGain()
        osc.type = 'triangle'
        osc.frequency.setValueAtTime(f, now)
        osc.frequency.exponentialRampToValueAtTime(f * 0.4, now + 0.023)
        v.gain.setValueAtTime(0.048, now)
        v.gain.exponentialRampToValueAtTime(0.00001, now + 0.034)
        osc.connect(v).connect(ctx.destination)
        osc.start(now)
        osc.stop(now + 0.036)
      }
      return true
    } catch {
      if (version !== clickGeneration) return
      return false
    }
  }

  let generation = 0
  let preparing = false

  async function compose(ctx: AudioContext, version: number, song: (typeof compositions)[number]) {
    const rate = 32_000,
      len = Math.round(song.beat * 32 * rate),
      buffer = ctx.createBuffer(2, len, rate)
    for (let c = 0; c < 2; c++) {
      const data = buffer.getChannelData(c)
      function tone(note: number, when: number, duration: number, level: number, attack: number) {
        const offset = Math.round(rate * when),
          hz = 440 * 2 ** ((note - 69) / 12) * (c ? 1.0008 : 1)
        for (let i = 0; i < duration * rate; i++) {
          const t = i / rate,
            w = t * hz * Math.PI * 2
          const env = level * Math.min(1, t / attack) * Math.exp((-t * 4) / duration) * Math.min(1, (duration - t) * 12)
          const index = (offset + i) % len
          data[index] =
            (data[index] ?? 0) +
            env * (Math.sin(w) + 0.19 * Math.sin(w * 2.001) * Math.exp(-t * 4) + 0.04 * Math.sin(w * 3))
        }
      }
      for (const [bar, chord] of song.chords.entries()) {
        // Yield to input and cancel obsolete tracks before synthesizing another bar.
        // Each bar deliberately yields before the next CPU-bound block.
        // oxlint-disable-next-line no-await-in-loop
        await new Promise<void>((resolve) => {
          setTimeout(resolve, 0)
        })
        if (generation !== version) return null

        const base = bar * 8 * song.beat
        chord.forEach((note, k) => {
          tone(note, base + k * 0.057, song.beat * 11, 0.063, 0.16)
        })
        tone((chord[0] ?? 0) - 12, base, 8 * song.beat, 0.097, 0.045)
        song.pattern.forEach((step, n) => {
          if (step < 0) return
          const key = (chord[step] ?? 0) + (bar === 3 && n === 7 ? 0 : 12)
          tone(key, base + n * song.beat, 1.45, 0.088, 0.009)
          tone(key, base + (n + 1.5) * song.beat + 0.04 * c, 1.1, 0.022, 0.02)
        })
      }
    }
    return buffer
  }

  const cache: AudioBuffer[] = []

  function stop(reset = true) {
    generation += 1
    preparing = false

    if (voice) {
      elapsed += (context?.currentTime ?? started) - started
      try {
        voice.stop()
      } catch (error) {
        if (!(error instanceof DOMException) || error.name !== 'InvalidStateError') throw error
      } finally {
        voice.disconnect()
      }
      voice = null
    }
    if (reset) elapsed = 0
  }

  async function toggle(i: number) {
    const song = compositions[i]
    if (!song) return
    if (voice || preparing) {
      stop(false)
      return
    }
    if (i !== track) elapsed = 0
    track = i
    generation += 1
    const version = generation
    preparing = true

    let clip = cache[i]
    let ctx: AudioContext
    try {
      ctx = await unlock()
      if (version !== generation) return
      clip ??= (await compose(ctx, version, song)) ?? undefined
    } finally {
      if (generation === version) preparing = false
    }

    if (!clip || version !== generation) return
    cache[i] = clip

    voice = ctx.createBufferSource()
    voice.buffer = clip
    voice.loop = true
    voice.connect(ctx.destination)
    started = ctx.currentTime
    voice.start(0, elapsed % clip.duration)
  }

  return {
    compositions,
    stop,
    toggle,
    click,
    get playing() {
      return preparing || !!voice
    },
    setClicks(on: boolean) {
      enabled = on
      if (!on) clickGeneration += 1
    },
    dispose() {
      stop()
      clickGeneration += 1
      void context?.close()
      context = undefined
    },
  }
}
