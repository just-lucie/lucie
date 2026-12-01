import { palette as p } from '../theme'

export function GinghamPattern({ id, size, offset = 0, projection }: { id: string; size: number; offset?: number; projection?: string }) {
  return <pattern id={id} width={size} height={size} patternTransform={`${projection ?? ''} translate(0 ${offset})`} patternUnits="userSpaceOnUse">
    <path d={`M0 0H${size}V${size}H0Z`} fill={p.paper}/>
    <path d={`M0 0H${size / 2}V${size}H0Z`} fill={p.lavender} opacity=".62"/>
    <path d={`M0 0H${size}V${size / 2}H0Z`} fill={p.lavender} opacity=".62"/>
  </pattern>
}

export function CounterTop() {
  return <path d="M2 4 42 -41 1372 -43 1409 0Z" fill={p.woodTop}/>
}

export function CafeCounter() {
  return <>
    <path d="M18 35H1398V224H18Z" fill={p.tile}/>
    <path d="M18 61H1398M18 156H1398" stroke={p.grout} strokeWidth="1.5"/>
    {Array.from({ length: 13 }, (_, column) => <path key={column}
      d={`M${61 + 106 * column} 35V224`} stroke={p.grout} strokeWidth="1.5"/>)}
    <path d="M2 4 1409 0 1414 31 0 36Z" fill={p.wood}/>
  </>
}

export function GinghamClothTop() {
  return <path d="M4 -15 17 -41 150 -42 139 -16 139 -14 4 -13Z" fill="url(#cloth-top-gingham)"/>
}

export function GinghamCloth() {
  return <path d="M4 -15 139 -16 135 163Q73 173 0 162Z" fill="url(#cloth-gingham)"/>
}

export function StartButton() {
  return <>
    <path d="M4 4 342 0 347 71 0 75Z" fill={p.red}/>
    <text x="173" y="46" textAnchor="middle" fill={p.cream} fontSize="31"
      fontStyle="italic" fontWeight="bold">Let’s make coffee!</text>
  </>
}
