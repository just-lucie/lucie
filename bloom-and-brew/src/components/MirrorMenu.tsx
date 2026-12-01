import { palette as p } from '../theme'

const stickers = [
  { x: 102, y: 68, name: 'Flat White', color: p.ivory },
  { x: 36, y: 121, name: 'Latte', color: p.pink },
  { x: 162, y: 121, name: 'Cappuccino', color: p.brass },
  { x: 64, y: 233, name: 'Americano', color: p.navy },
  { x: 149, y: 226, name: 'Espresso', color: p.red },
]

function CoffeeSticker({ x, y, name, color }: typeof stickers[number]) {
  return <g transform={`translate(${x} ${y}) rotate(-4) scale(.72)`}>
    <title>{name}</title>
    <ellipse cy="32" rx="26" ry="8" fill={p.cream}/>
    <path d="M17 3Q36 -2 30 17Q26 23 16 22" fill="none" stroke={p.cream} strokeWidth="7"/>
    <path d="M-21 0 20 0 15 25Q7 36 -13 27Z" fill={color} stroke={p.cream} strokeWidth="3"/>
    <ellipse rx="20" ry="6" fill={p.coffee} stroke={p.cream} strokeWidth="2.5"/>
  </g>
}

export function MirrorMenu() {
  return <>
    <path d="M201 17 240 0 259 338 195 353Z" fill={p.frame}/>
    <path d="M.5 14 202 17 196 353 0 347Z" fill={p.tile}/>
    <path d="M.5 14 37 -3 240 0 202 17Z" fill={p.tile}/>
    <path d="M.5 14 202 17" fill="none" stroke={p.frame} strokeOpacity=".72"/>
    <path d="M8 25 192 27 188 340 10 330Z" fill={p.mirror}/>
    <path d="M8 48 191 70 190 110 8 90Z" fill={p.cream} opacity=".62"/>
    {stickers.map(sticker => <CoffeeSticker key={sticker.name} {...sticker}/>)}
    <g transform="rotate(-4 102 174)" textAnchor="middle" fill={p.mirrorText}>
      <text x="103" y="162" fontSize="24" fontWeight="bold" fontStyle="italic">Today’s</text>
      <text x="103" y="184" fontSize="17" fontWeight="bold">MENU</text>
    </g>
    <text x="97" y="310" textAnchor="middle" fill={p.cream} fontSize="17"
      fontWeight="bold" fontStyle="italic" transform="rotate(-4 97 310)">Bloom &amp; Brew</text>
  </>
}
