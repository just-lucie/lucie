import type { ReactNode } from 'react'

type Placement = readonly [number, number, number, number]
type SceneItem = { name: string; placement: Placement; art: ReactNode }

export function Scene({ items }: { items: SceneItem[] }) {
  return [...items].sort((a, b) => a.placement[3] - b.placement[3]).map(({ name, placement, art }) => {
    const [x, y, scale] = placement
    return <g key={name} data-object={name} transform={`translate(${x} ${y}) scale(${scale})`}>{art}</g>
  })
}
