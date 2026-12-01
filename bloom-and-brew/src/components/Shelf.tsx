import { palette as p } from '../theme'

export function PendantLight({ lit = true }: { lit?: boolean }) {
  return <>
    <path d="M0 0V105" stroke={p.ink} strokeWidth="2.5"/>
    <path d="M-57 142Q-27 102 0 102Q28 103 57 142Q27 143 0 141Z" fill={p.navy}/>
    <path d="M-42 143Q-14 134 20 139Q37 140 42 145Q28 152 -3 151Q-43 151 -42 143Z" fill={lit ? p.brass : p.grout}/>
    <ellipse cx="0" cy="151" rx="11" ry="7" fill={lit ? p.bulb : p.frame}/>
  </>
}

export function CoffeeShelf() {
  return <path d="M2 4 607 -.5 610 28 0 31Z" fill={p.wood}/>
}

export const beans = {
  ethiopia: { name: 'ETHIOPIA', number: '01', body: p.red, lid: p.tile, variant: 0 },
  colombia: { name: 'COLOMBIA', number: '02', body: p.mustard, lid: p.navy, variant: 1 },
  brazil: { name: 'BRAZIL', number: '03', body: p.ochre, lid: p.sand, variant: 2 },
  sumatra: { name: 'SUMATRA', number: '04', body: p.plum, lid: 'url(#jar-gingham)', variant: 3 },
  yunnan: { name: 'YUNNAN', number: '05', body: p.navy, lid: p.red, variant: 4 },
}

const bodies = [
  'M15 23 61 24 64 36Q86 52 79 99Q49 123 4 106Q-7 64 12 37Z',
  'M15 23 68 23 77 43 75 108Q42 115 1 106L3 43Z',
  'M13 21 59 22 64 36Q79 52 76 101Q54 121 2 106L1 52Q1 41 11 30Z',
  'M17 24 64 25 68 38Q80 48 74 105Q36 122 0 102L4 51Q6 39 15 31Z',
  'M11 23 57 23 62 36Q77 55 75 102Q48 121 1 105L0 51Q0 41 9 32Z',
]

export function CoffeeBeanJar({ bean }: { bean: keyof typeof beans }) {
  const { name, number, body, lid, variant } = beans[bean]
  return <>
    <path d={bodies[variant]} fill={body}/>
    <path d="M8 53Q38 60 71 53L70 91Q43 100 9 92Z" fill={p.cream}/>
    <path d="M8 3Q35 -3 63 1L68 24Q41 32 7 27Z" fill={lid}/>
    <text x="39" y="68" textAnchor="middle" fill={p.ink} fontSize="11">N° {number}</text>
    <text x="39" y="83" textAnchor="middle" fill={body} fontSize="12" fontWeight="bold">{name}</text>
  </>
}
