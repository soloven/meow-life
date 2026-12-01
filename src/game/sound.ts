class SoundManager {
  private ctx: AudioContext | null = null
  public muted = false

  private ensureCtx(): AudioContext | null {
    if (this.muted) return null
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (AudioCtx) {
        this.ctx = new AudioCtx()
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  public playMeow(pitch = 1) {
    const ctx = this.ensureCtx()
    if (!ctx) return
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(520 * pitch, now)
    osc.frequency.exponentialRampToValueAtTime(760 * pitch, now + 0.09)
    osc.frequency.exponentialRampToValueAtTime(440 * pitch, now + 0.26)

    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(0.12, now + 0.04)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.3)
  }

  public playPurr() {
    const ctx = this.ensureCtx()
    if (!ctx) return
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const lfo = ctx.createOscillator()
    const lfoGain = ctx.createGain()
    const gain = ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(110, now)
    lfo.frequency.setValueAtTime(24, now)
    lfoGain.gain.setValueAtTime(0.04, now)

    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(0.06, now + 0.08)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38)

    lfo.connect(lfoGain)
    lfoGain.connect(gain.gain)
    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(now)
    lfo.start(now)
    osc.stop(now + 0.4)
    lfo.stop(now + 0.4)
  }

  public playEat() {
    const ctx = this.ensureCtx()
    if (!ctx) return
    const now = ctx.currentTime
    ;[0, 0.11, 0.22].forEach((offset, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(340 + i * 70, now + offset)
      osc.frequency.exponentialRampToValueAtTime(520 + i * 60, now + offset + 0.07)
      gain.gain.setValueAtTime(0.09, now + offset)
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.08)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + offset)
      osc.stop(now + offset + 0.09)
    })
  }

  public playPop(freq = 560) {
    const ctx = this.ensureCtx()
    if (!ctx) return
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, now)
    osc.frequency.exponentialRampToValueAtTime(freq * 1.45, now + 0.08)
    gain.gain.setValueAtTime(0.08, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.1)
  }

  public playSparkle() {
    const ctx = this.ensureCtx()
    if (!ctx) return
    const now = ctx.currentTime
    ;[587, 784, 1046].forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(freq, now + i * 0.06)
      gain.gain.setValueAtTime(0.07, now + i * 0.06)
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.14)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + i * 0.06)
      osc.stop(now + i * 0.06 + 0.15)
    })
  }
}

export const sound = new SoundManager()
