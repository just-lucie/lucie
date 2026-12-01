import { palette as p } from '../theme'

export function Header() {
  return <>
    <text x="65" y="80" className="wordmark" fill={p.red} fontSize="62"
      fontStyle="italic" fontWeight="900" textLength="412" lengthAdjust="spacingAndGlyphs">Bloom &amp; Brew</text>
    <text x="69" y="115" fill={p.ink} fontSize="18" letterSpacing="2.4">JUSTILL’S COFFEE BOX，ONE JAR AT A TIME</text>
    <g fill={p.ink} fontSize="27">
      <text x="1134" y="73">Café</text>
      <text x="1227" y="73">Recipes</text>
      <text x="1354" y="73">Journal</text>
    </g>
    <path d="M61 139Q728 147 1455 137" stroke={p.wood} strokeWidth="2.15" fill="none"/>
  </>
}
