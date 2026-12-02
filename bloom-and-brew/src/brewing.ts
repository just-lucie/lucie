import { useCallback, useEffect, useRef, useState } from 'react'
import { finish, layout } from './theme'
import { playBrewAudio } from './brewAudio'
import type { beans } from './components/Shelf'

export type Bean = keyof typeof beans
export type Point = { x: number; y: number }

export const numberGesturesFlavor = 'Chinese Number Gestures'

export const flavors = {
  colombia: [numberGesturesFlavor, 'Standard Chinese Sign Language'],
  brazil: ['Hazelnut', 'Milk Chocolate', 'Toffee'],
  sumatra: ['Dark Chocolate', 'Cedar', 'Spice'],
  yunnan: ['Brown Sugar', 'Dried Plum', 'Black Tea'],
} satisfies Record<Exclude<Bean, 'ethiopia'>, string[]>

const empty = { phase: 'idle', fill: 0, field: 0, arrival: 0, stream: 0 } as const
type Frame = Omit<typeof empty, 'phase' | 'fill' | 'field' | 'arrival' | 'stream'> & {
  phase: 'idle' | 'beans' | 'prime' | 'pour' | 'done'
  fill: number
  field: number
  arrival: number
  stream: number
  jar?: Point & { angle: number }
}

export const hopperTarget = { x: layout.hopper[0] + 65, y: layout.hopper[1] + 10 }
const clamp = (value: number) => Math.min(1, Math.max(0, value))
const blend = (a: number, b: number, t: number) => a + (b - a) * t

export function useBrewing() {
  const [frame, setFrame] = useState<Frame>(empty)
  const animation = useRef(0)
  const locked = useRef(false)
  const stopAudio = useRef<() => void>(() => {})
  const reset = useCallback(() => {
    cancelAnimationFrame(animation.current)
    stopAudio.current()
    locked.current = false
    setFrame(empty)
  }, [])

  useEffect(() => {
    const silence = () => stopAudio.current()
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) reset()
    }
    window.addEventListener('pagehide', silence)
    window.addEventListener('pageshow', restore)
    return () => {
      window.removeEventListener('pagehide', silence)
      window.removeEventListener('pageshow', restore)
      cancelAnimationFrame(animation.current)
      silence()
    }
  }, [reset])

  function start(bean: Bean, from: Point) {
    if (locked.current) return
    locked.current = true
    const [homeX, homeY] = layout[bean]
    const target = { x: hopperTarget.x - 45, y: hopperTarget.y - 30 }
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    stopAudio.current = playBrewAudio(reduced)
    const began = performance.now()
    const { beansMs, primeMs, arrivalMs, fillMs, stopMs } = finish.brew

    function tick(now: number) {
      const elapsed = now - began
      if (reduced || elapsed >= beansMs + primeMs + arrivalMs + fillMs + stopMs) {
        setFrame({ phase: 'done', fill: 1, field: 1, arrival: 1, stream: 0 })
        return
      }
      if (elapsed < beansMs) {
        const progress = elapsed / beansMs
        const inward = clamp(progress / .35)
        const outward = clamp((progress - .68) / .32)
        setFrame({
          ...empty, phase: 'beans',
          jar: {
            x: blend(blend(from.x, target.x, inward), homeX, outward),
            y: blend(blend(from.y, target.y, inward), homeY, outward),
            angle: 80 * inward * (1 - outward),
          },
        })
      } else if (elapsed < beansMs + primeMs) {
        setFrame({ ...empty, phase: 'prime' })
      } else {
        const pouring = elapsed - beansMs - primeMs
        setFrame({
          phase: 'pour',
          fill: clamp((pouring - arrivalMs) / fillMs),
          field: clamp(pouring / (arrivalMs + fillMs)),
          arrival: clamp(pouring / arrivalMs),
          stream: 1 - clamp((pouring - arrivalMs - fillMs) / stopMs),
        })
      }
      animation.current = requestAnimationFrame(tick)
    }
    tick(began)
  }
  return { frame, start, reset }
}
