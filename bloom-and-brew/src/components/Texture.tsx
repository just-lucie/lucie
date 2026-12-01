import { canvas, finish, palette as p } from '../theme'

function random(seed: number) {
  let value = Math.imul(seed ^ (seed >>> 16), 0x7feb352d)
  value = Math.imul(value ^ (value >>> 15), 0x846ca68b)
  return ((value ^ (value >>> 16)) >>> 0) / 4294967296
}

export function GrainPattern() {
  return <pattern id="paper-grain" width="197" height="173" patternUnits="userSpaceOnUse">
    {Array.from({ length: 470 }, (_, i) => {
      const key = i * i + 31 * i + 7
      const x = 197 * random(key + 291)
      const y = 173 * random(19 * key + 91)
      const size = (0.35 + 1.60 * random(57 * key + 17))
      return <path key={i} transform={`translate(${x} ${y}) scale(${size})`}
        d="M0 .25 1.4 0 1.55 1.7 .23 1.61Z" fill={p.highlight}
        opacity={0.19 + 0.78 * random(73 * key + 67)} />
    })}
  </pattern>
}

export function Texture() {
  return <rect width={canvas.width} height={canvas.height} fill="url(#paper-grain)"
    opacity={finish.texture} pointerEvents="none" aria-hidden="true" />
}
