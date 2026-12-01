import { machineLayout, palette as p } from '../theme'
import { Scene } from './Scene'

export function BeanHopper() {
  return <>
    <path d="M7 19 130 18 119 49 95 70H38L15 49Z" fill={p.mustard}/>
    <path d="M0 5Q67 -5 137 5V23Q59 32 0 23Z" fill={p.navy}/>
    <path d="M33 67H100L112 83H22Z" fill={p.navy}/>
  </>
}

export function PressureGauge({ angle = 31 }: { angle?: number }) {
  return <>
    <circle r="28.5" fill={p.navy}/>
    <circle r="24" fill={p.paper}/>
    {[-118, -86, -55, -29, 0, 29, 56, 87, 118].map(tick =>
      <path key={tick} d="M0 -21V-15" transform={`rotate(${tick})`} stroke={p.ink} strokeWidth="2"/>)}
    <path d="M0 1V-20" transform={`rotate(${angle})`} stroke={p.red} strokeWidth="4"/>
  </>
}

export function Portafilter() {
  return <>
    <path d="M33 0H144V25H33Z" fill={p.tile} stroke={p.wood} strokeWidth="2"/>
    <path d="M51 25H126V40H51Z" fill={p.navy}/>
    <path d="M91 34V53" stroke={p.wood} strokeWidth="7" strokeLinecap="round"/>
    <path d="M12 75 82 38" stroke={p.ink} strokeWidth="23" strokeLinecap="round"/>
  </>
}

export function SteamWand() {
  return <>
    <path d="M-8 2V42L5 59 14 137" fill="none" stroke={p.cream} strokeWidth="9"
      strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M5 60 10 86" stroke={p.navy} strokeWidth="13"/>
  </>
}

export function EspressoMachine({ pressure }: { pressure?: number }) {
  return <>
    <path d="M451 38 489 0 489 268 465 300 447 263Z" fill={p.olive}/>
    <path d="M14 38Q221 36 451 38L466 286 4 286 5 49Z" fill={p.mustard}/>
    <path d="M14 38 49 2Q248 -2 489 0L451 38Q216 36 14 38Z" fill={p.machineLining}/>
    <path d="M22 38 450 38 457 111Q229 122 13 111Z" fill={p.tile}/>
    <path d="M42 126H427V283H42Z" fill={p.machineLining}/>
    <path d="M59 126H139L128 157H69Z" fill={p.navy}/>
    <ellipse cx="469" cy="84" rx="13" ry="26" fill={p.navy}/>
    <text x="235" y="58" textAnchor="middle" fill={p.ink} fontSize="17" fontStyle="italic">Bloom &amp; Brew</text>
    {[58, 100, 142, 332, 372, 414].map(x =>
      <circle key={x} cx={x} cy="82" r="12" fill={p.navy}/>)}
    <Scene items={[
      { name: 'gauge', placement: machineLayout.gauge, art: <PressureGauge angle={pressure}/> },
      { name: 'portafilter', placement: machineLayout.portafilter, art: <Portafilter/> },
      { name: 'steam-wand', placement: machineLayout.wand, art: <SteamWand/> },
    ]}/>
    <path d="M6 276H464L471 303H0Z" fill={p.navy}/>
    <path d="M39 281H431M34 287H438M28 294H442" stroke={p.tile} strokeWidth="3"/>
  </>
}

export function GlassCoffeeCup({ level = 0.48 }: { level?: number }) {
  const liquidY = 42 - Math.max(0, Math.min(1, level)) * 32
  return <>
    <defs>
      <clipPath id="glass-interior"><path d="M3 9H59L53 37Q49 47 31 47Q14 47 10 38Z"/></clipPath>
    </defs>
    <path d="M57 13Q84 5 82 24Q82 40 56 39" fill="none" stroke={p.glass} strokeWidth="7"/>
    <path d="M57 13Q84 5 82 24Q82 40 56 39" fill="none" stroke={p.cream} strokeWidth="3"/>
    <path d="M1 6Q27 -2 61 5L55 38Q52 51 31 51Q13 52 8 39Z" fill={p.glass} fillOpacity=".23"/>
    {level > 0 && <g clipPath="url(#glass-interior)">
      <path d={`M1 ${liquidY}H61V47H1Z`} fill={p.coffee} data-liquid-level={level}/>
      <ellipse cx="31" cy={liquidY} rx="27" ry="4" fill={p.crema}/>
    </g>}
    <path d="M1 6Q27 -2 61 5L55 38Q52 51 31 51Q13 52 8 39Z" fill="none" stroke={p.glass} strokeWidth="3"/>
    <ellipse cx="30" cy="6" rx="29" ry="4.4" fill="none" stroke={p.glass} strokeWidth="2"/>
    <path d="M8 12 14 36" fill="none" stroke={p.cream} strokeWidth="3" strokeLinecap="round"/>
  </>
}

export function Tamper() {
  return <>
    <path d="M21 59Q29 44 20 29Q8 -1 38 0Q67 0 54 29Q46 44 53 59Z" fill={p.wood}/>
    <path d="M9 57H64V70H9Z" fill={p.navy}/>
    <path d="M0 68H73V86H0Z" fill={p.wood}/>
  </>
}
