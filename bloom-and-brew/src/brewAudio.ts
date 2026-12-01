import { finish } from './theme'

// OJO's triangular pump hum and band-pass noise, timed to the brewing animation.
export function playBrewAudio(reduced: boolean): () => void {
  let audio: AudioContext | undefined
  const stop = () => {
    if (audio && audio.state !== 'closed') void audio.close().catch(() => {})
  }
  try {
    const Audio = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Audio) return stop
    const context = audio = new Audio()
    const { beansMs, primeMs, arrivalMs, fillMs, stopMs } = finish.brew
    const starts = context.currentTime + (reduced ? 0 : beansMs / 1000)
    const pours = starts + primeMs / 1000
    const fades = reduced ? starts + .22 : pours + (arrivalMs + fillMs) / 1000
    const ends = fades + stopMs / 1000

    const master = context.createGain()
    master.gain.setValueAtTime(0, starts)
    master.gain.linearRampToValueAtTime(.16, starts + .12)
    master.gain.setValueAtTime(.16, fades)
    master.gain.linearRampToValueAtTime(0, ends)
    master.connect(context.destination)

    const pump = context.createOscillator()
    pump.type = 'triangle'
    pump.frequency.value = 76
    const pumpGain = context.createGain()
    pumpGain.gain.value = .3
    pump.connect(pumpGain).connect(master)
    pump.start(starts)
    pump.stop(ends)
    pump.onended = stop

    if (!reduced) {
      const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate)
      const samples = buffer.getChannelData(0)
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1

      const water = context.createBufferSource()
      water.buffer = buffer
      water.loop = true
      const filter = context.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.value = 850
      filter.Q.value = .6
      const waterGain = context.createGain()
      waterGain.gain.setValueAtTime(0, pours)
      waterGain.gain.linearRampToValueAtTime(.28, pours + arrivalMs / 1000)
      water.connect(filter).connect(waterGain).connect(master)
      water.start(pours)
      water.stop(ends)
    }
    void context.resume().catch(stop)
  } catch {
    stop()
  }
  return stop
}
