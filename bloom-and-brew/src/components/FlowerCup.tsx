import { palette as p } from '../theme'

const roses = [
  { x: 51, y: 77, scale: 1.01, angle: -32, color: p.flowerPeach, fold: p.peachFold },
  { x: 88, y: 64, scale: .91, angle: -12, color: p.flowerBlue, fold: p.blueFold },
  { x: 120, y: 39, scale: .72, angle: 18, color: p.flowerIvory, fold: p.flowerIvoryFold },
  { x: 177, y: 66, scale: .81, angle: 23, color: p.flowerPink, fold: p.roseFold },
  { x: 211, y: 106, scale: .72, angle: 30, color: p.flowerBlue, fold: p.blueFold },
  { x: 35, y: 118, scale: .68, angle: -19, color: p.flowerIvory, fold: p.flowerIvoryFold },
  { x: 72, y: 124, scale: .72, angle: -39, color: p.flowerPeach, fold: p.peachFold },
  { x: 119, y: 124, scale: .77, angle: 15, color: p.flowerPink, fold: p.roseFold },
  { x: 185, y: 133, scale: .99, angle: 12, color: p.flowerBlue, fold: p.blueFold },
  { x: 227, y: 142, scale: .52, angle: 28, color: p.flowerPink, fold: p.roseFold },
  { x: 101, y: 161, scale: 1.07, angle: -14, color: p.flowerPink, fold: p.roseFold },
  { x: 160, y: 171, scale: .91, angle: 11, color: p.flowerPeach, fold: p.peachFold },
]

function Rose({ x, y, scale, angle, color, fold }: typeof roses[number]) {
  return <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
    <path d="M-29 -9Q-35 -19 -22 -24Q-15 -33 -4 -27Q9 -35 19 -24Q33 -23 30 -10Q40 1 30 11Q28 24 12 26Q0 34 -14 26Q-32 22 -33 8Q-40 -2 -29 -9Z" fill={color}/>
    <path d="M-29 -9Q-20 -28 -6 -20Q6 -31 19 -18Q31 -17 27 -3Q17 -12 9 -10Q-3 -17 -12 -7Q-20 -6 -29 -9Z
      M-24 9Q-13 17 2 18Q15 18 26 7Q21 24 4 25Q-14 27 -24 9Z
      M-12 -6Q-5 -16 7 -10Q19 -8 15 4Q10 10 0 8Q-6 5 -3 -1Q2 -6 8 -1Q2 -2 2 3Q10 5 11 -2Q8 -8 1 -6Q-7 -5 -12 -6Z" fill={fold}/>
    <path d="M-29 -9Q-16 -10 -12 -3Q-14 8 -1 15Q13 17 27 3
      M-22 -24Q-15 -24 -6 -20M19 -24Q21 -20 21 -15
      M-34 6Q-26 13 -17 15Q-8 24 5 24Q21 24 29 14
      M-11 -6Q-8 -16 4 -12Q17 -12 18 -1Q18 8 8 10Q-3 12 -6 4Q-7 -2 0 -4Q5 -7 9 -2"
      fill="none" stroke={p.highlight} strokeOpacity=".59" strokeWidth="1.8" strokeLinecap="round"/>
  </g>
}

function Orchid({ x, y, scale, angle }: { x: number; y: number; scale: number; angle: number }) {
  return <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
    <path d="M-4 2Q-17 -13 -8 -26Q-3 -37 5 -26Q12 -19 8 -5Q15 -10 24 -3Q32 4 23 11Q15 16 8 10Q10 24 -1 24Q-13 24 -8 11Q-23 16 -28 6Q-30 -5 -18 -8Q-11 -8 -4 2Z" fill={p.orchid}/>
    <path d="M-4 1Q-13 -13 -22 -9Q-35 -3 -25 8Q-18 15 -6 8Q-13 18 -6 24Q2 30 8 18Q11 12 6 7Q17 15 25 9Q35 1 22 -7Q12 -11 5 0Z" fill={p.orchidLight}/>
    <path d="M-6 4Q-5 -3 1 -3Q8 -2 8 4Q3 10 -2 12Q-2 7 -6 4Z" fill={p.orchidCenter}/>
  </g>
}

const fronds = [
  { x: 55, y: 42, angle: -27, scale: .92 },
  { x: 72, y: 31, angle: -10, scale: .94 },
  { x: 200, y: 75, angle: 58, scale: .95 },
  { x: 231, y: 99, angle: 43, scale: 1 },
  { x: 235, y: 160, angle: 53, scale: .9 },
]

function BlueSprig({ x, y, angle, scale }: typeof fronds[number]) {
  return <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
    <path d="M1 19Q-2 0 0 -26" fill="none" stroke={p.blueFold} strokeWidth="1.7"/>
    <path d="M0 -22Q-6 -25 -2 -34Q3 -30 2 -24Q6 -30 9 -30Q9 -24 2 -19
      M-1 -9Q-12 -12 -13 -22Q-7 -20 -3 -16Q-7 -24 -5 -26Q0 -22 1 -14
      M1 -9Q7 -20 14 -21Q12 -17 8 -13Q13 -16 16 -13Q14 -7 1 -6
      M0 2Q-10 1 -17 -11Q-10 -10 -6 -6Q-10 -14 -7 -16Q-1 -9 1 -2
      M1 6Q7 -7 14 -7Q14 -3 9 0Q17 -3 18 1Q11 8 1 8
      M1 14Q-10 13 -15 5Q-10 4 -4 9Q-8 2 -6 0Q-1 4 2 12Z" fill={p.flowerBlue}/>
  </g>
}

export function FlowerCup({ pull = null, petalStart = null, onPetalEnd }: {
  pull?: number | null
  petalStart?: number | null
  onPetalEnd?: () => void
}) {
  const travel = pull ?? 0
  const stemBase = 209
  const flowerCenter = 142
  const leafBase = 184
  const bend = travel / (stemBase - flowerCenter)
  const pullStyle = { transform: `translateY(${travel}px)` }
  return <>
    <path d="M116 209Q86 140 51 83M128 209Q107 123 82 49M139 209Q138 119 122 40M148 210Q172 128 216 68"
      fill="none" stroke={p.stem} strokeWidth="3.5"/>
    <path className="flower-pull" data-pulling={pull !== null}
      style={{ transform: `translateY(${stemBase}px) scaleY(${1 - bend}) translateY(-${stemBase}px)` }}
      d={`M158 ${stemBase}C176 195 199 198 212 ${leafBase}S222 154 227 ${flowerCenter}`}
      fill="none" stroke={p.stem} strokeWidth="3.5"/>
    <path d="M49 160Q28 157 14 140Q32 133 49 142Q58 147 65 158Z
      M80 183Q59 182 47 164Q70 159 86 181Z" fill={p.leaf}/>
    <g className="flower-pull" data-pulling={pull !== null}
      style={{ transform: `translateY(${(stemBase - leafBase) * bend}px)` }}>
      <path d="M219 168Q230 149 256 145Q253 167 230 179L213 184Z" fill={p.leaf}/>
    </g>
    {fronds.map(frond => <BlueSprig key={frond.x} {...frond}/>)}
    <g transform="translate(223 63) rotate(29)">
      <path d="M0 27Q4 19 3 9" fill="none" stroke={p.stem} strokeWidth="2.8"/>
      <path d="M0 13Q-14 8 -13 -10Q-12 -21 -4 -23Q5 -21 11 -12Q17 1 0 13Z" fill={p.flowerPink}/>
      <path d="M0 12Q-12 6 -9 -8Q-6 -18 -4 -22Q-2 -13 3 -9Q10 -1 0 12Z" fill={p.flowerIvory}/>
    </g>
    {roses.map(rose => rose.x === 227
      ? <g key={rose.x} className="flower-pull" data-pulling={pull !== null} style={pullStyle}><Rose {...rose}/></g>
      : <Rose key={rose.x} {...rose}/>)}
    <Orchid x={173} y={99} scale={.69} angle={20}/>
    <Orchid x={146} y={89} scale={1.05} angle={-13}/>
    <Orchid x={104} y={108} scale={.63} angle={31}/>
    <path d="M200 221Q267 207 264 248Q263 280 204 277" stroke={p.tile} strokeWidth="20" fill="none"/>
    <path d="M75 207Q140 190 207 207L200 275Q193 309 133 302Q86 302 82 272Z" fill={p.tile}/>
    <ellipse cx="141" cy="207" rx="66" ry="7.5" fill={p.grout}/>
    <path d="M116 209 110 185M127 209 122 185M138 209 139 185M149 209 154 186M159 208 168 185"
      fill="none" stroke={p.stem} strokeWidth="4.5"/>
    <path d="M88 225 96 268" stroke={p.cream} strokeWidth="5" opacity=".72"/>
    {petalStart !== null && <g transform={`translate(236 ${148 + petalStart})`}>
      <path className="falling-petal" d="M0 -4Q7 -6 7 -1Q5 5 0 4Q-3 0 0 -4Z"
        fill={p.flowerPink} onAnimationEnd={onPetalEnd}/>
    </g>}
  </>
}
