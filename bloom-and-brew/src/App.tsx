import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent } from 'react'
import { flavors, hopperTarget, numberGesturesFlavor, useBrewing } from './brewing'
import type { Bean, Point } from './brewing'
import { dictationModes, dictationOptions, dictationUrl, selectedDictationMode } from './dictation'
import type { DictationMode } from './dictation'
import { DictationNotebook } from './components/DictationNotebook'
import { BrewResult, brewResultUrl, selectedBrewResult } from './components/BrewResult'
import { canvas, finish, layout, palette } from './theme'
import { Header } from './components/Header'
import { CoffeeBeanJar, CoffeeShelf, PendantLight, beans } from './components/Shelf'
import { MirrorMenu } from './components/MirrorMenu'
import { BeanHopper, EspressoMachine, GlassCoffeeCup, Tamper } from './components/Machine'
import { FlowerCup } from './components/FlowerCup'
import { CafeCounter, CounterTop, GinghamCloth, GinghamClothTop, GinghamPattern, StartButton } from './components/Counter'
import { GrainPattern, Texture } from './components/Texture'
import { Scene } from './components/Scene'

const beanNames = Object.keys(beans) as (keyof typeof beans)[]
const scene = [
  { name: 'header', placement: layout.header, art: <Header/> },
  { name: 'coffee-shelf', placement: layout.shelf, art: <CoffeeShelf/> },
  { name: 'mirror-menu', placement: layout.mirror, art: <MirrorMenu/> },
  { name: 'bean-hopper', placement: layout.hopper, art: <BeanHopper/> },
  { name: 'tamper', placement: layout.tamper, art: <Tamper/> },
  { name: 'counter-top', placement: layout.counterTop, art: <CounterTop/> },
  { name: 'cafe-counter', placement: layout.counter, art: <CafeCounter/> },
  { name: 'gingham-cloth-top', placement: layout.clothTop, art: <GinghamClothTop/> },
  { name: 'gingham-cloth', placement: layout.cloth, art: <GinghamCloth/> },
  { name: 'start-button', placement: layout.start, art: <StartButton/> },
]

const [hopperX, hopperY] = layout.hopper
const [flowerX, flowerY, flowerScale] = layout.flowers
const buttonRect = (x: number, y: number, width: number, height: number): CSSProperties => ({
  left: `${x / canvas.width * 100}%`,
  top: `${y / canvas.height * 100}%`,
  width: `${width / canvas.width * 100}%`,
  height: `${height / canvas.height * 100}%`,
})

type Drag = { bean: Bean; pointer: number; start: Point; position: Point; moving: boolean }

type Selection = { bean: 'ethiopia'; flavor: string; mode: DictationMode }
  | { bean: Exclude<Bean, 'ethiopia'>; flavor: string; mode?: never }

export function App() {
  const mode = selectedDictationMode()
  if (mode) return <DictationNotebook mode={mode}/>

  const result = selectedBrewResult()
  return result ? <BrewResult {...result}/> : <Cafe/>
}

function Cafe() {
  const [inspected, setInspected] = useState<Bean | null>(null)
  const [selection, setSelection] = useState<Selection | null>(null)
  const [lightsOn, setLightsOn] = useState(true)
  const lightPull = useRef<{ pointer: number; y: number } | null>(null)
  const [flowerPull, setFlowerPull] = useState<number | null>(null)
  const [petalStart, setPetalStart] = useState<number | null>(null)
  const [jarPrompt, setJarPrompt] = useState(0)
  const [hovered, setHovered] = useState<Bean | null>(null)
  const [moving, setMoving] = useState<Drag | null>(null)
  const drag = useRef<Drag | null>(null)
  const suppressedClick = useRef(false)
  const svg = useRef<SVGSVGElement>(null)
  const hopper = useRef<HTMLButtonElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const opener = useRef<HTMLButtonElement | null>(null)
  const brewCover = useRef<HTMLDivElement>(null)
  const { frame, start, reset } = useBrewing()

  const busy = frame.phase !== 'idle'
  const jar = frame.jar ?? moving?.position
  const airborne = frame.jar ? selection?.bean : moving?.bean
  const waveY = canvas.height - (canvas.height + 80) * frame.field
  const style = {
    '--paper': palette.paper,
    '--scene-ratio': canvas.width / canvas.height,
    '--ink': palette.ink,
    '--accent': palette.red,
    '--animation-duration': `${finish.animationMs}ms`,
    backgroundColor: frame.field === 1 ? palette.brewedPaper : undefined,
  } as CSSProperties

  useEffect(() => {
    if (inspected && !dialog.current?.open) dialog.current?.showModal()
  }, [inspected])

  useEffect(() => {
    if (!jarPrompt) return
    const timeout = window.setTimeout(() => setJarPrompt(0), 2000)
    return () => window.clearTimeout(timeout)
  }, [jarPrompt])

  useEffect(() => {
    if (frame.phase !== 'done' || !selection) return
    const url = selection.bean === 'ethiopia'
      ? dictationUrl(selection.mode)
      : selection.bean === 'colombia' && selection.flavor === numberGesturesFlavor
        ? './number-gestures/'
        : brewResultUrl(selection)
    const { holdMs, coverMs } = finish.brewExit
    let cover: Animation | undefined
    let active = true
    let fallback: number | undefined
    function navigate() {
      if (!active) return
      active = false
      window.clearTimeout(fallback)
      window.location.assign(url)
    }
    const timer = window.setTimeout(() => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches || !brewCover.current?.animate) {
        navigate()
        return
      }
      cover = brewCover.current.animate(
        [{ clipPath: 'circle(0% at 50% 100%)' }, { clipPath: 'circle(150% at 50% 100%)' }],
        { duration: coverMs, easing: 'cubic-bezier(.77, 0, .175, 1)', fill: 'forwards' },
      )
      fallback = window.setTimeout(navigate, coverMs + 100)
      void cover.finished.then(navigate, () => {})
    }, holdMs)
    return () => {
      active = false
      window.clearTimeout(timer)
      window.clearTimeout(fallback)
      cover?.cancel()
    }
  }, [frame.phase, selection])

  function confirmSelection(next: Selection) {
    setSelection(next)
    closeDialog()
    requestAnimationFrame(() => hopper.current?.focus({ preventScroll: true }))
  }

  function chooseBean(bean: Bean, trigger: HTMLButtonElement) {
    opener.current = trigger
    setInspected(bean)
  }

  function closeDialog(focusTarget = opener.current) {
    dialog.current?.close()
    setInspected(null)
    focusTarget?.focus({ preventScroll: true })
  }

  function point(event: PointerEvent): Point {
    const rect = svg.current!.getBoundingClientRect()
    return {
      x: (event.clientX - rect.left) * canvas.width / rect.width,
      y: (event.clientY - rect.top) * canvas.height / rect.height,
    }
  }

  function beginDrag(event: PointerEvent<HTMLButtonElement>, bean: Bean) {
    if (!event.isPrimary || event.button !== 0) return
    suppressedClick.current = false
    if (busy || frame.phase !== 'idle' || selection?.bean !== bean) return
    const [x, y] = layout[bean]
    drag.current = { bean, pointer: event.pointerId, start: point(event), position: { x, y }, moving: false }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function moveDrag(event: PointerEvent<HTMLButtonElement>) {
    const current = drag.current
    if (!current || current.pointer !== event.pointerId) return
    const next = point(event)
    const dx = next.x - current.start.x
    const dy = next.y - current.start.y
    if (!current.moving && Math.hypot(dx, dy) < 12) return
    const [x, y] = layout[current.bean]
    const updated = { ...current, moving: true, position: { x: x + dx, y: y + dy } }
    drag.current = updated
    setMoving(updated)
  }

  function endDrag(event: PointerEvent<HTMLButtonElement>, canceled = false) {
    const current = drag.current
    if (!current || current.pointer !== event.pointerId) return
    drag.current = null
    setMoving(null)
    if (!current.moving) return
    suppressedClick.current = true
    const end = point(event)
    const source = layout[current.bean]
    const insideHopper = end.x >= hopperX - 23 && end.x <= hopperX + 160
      && end.y >= hopperY - 35 && end.y <= hopperY + 95
    if (!canceled && insideHopper) {
      start(current.bean, { x: source[0] + end.x - current.start.x, y: source[1] + end.y - current.start.y })
    }
  }

  function pourSelected() {
    if (!selection || busy || frame.phase === 'done') return
    const [x, y] = layout[selection.bean]
    start(selection.bean, { x, y })
  }

  function startAgain() {
    if (busy) return
    reset()
    setSelection(null)
    setJarPrompt(count => count + 1)
    document.querySelector<HTMLButtonElement>('.jar-control')?.focus({ preventScroll: true })
  }

  const status = frame.phase === 'done'
    ? selection?.mode ? 'Your coffee is ready. Opening your dictation notebook…' : 'Your coffee is ready. Opening your brew result…'
    : busy ? 'Brewing your coffee…'
    : selection ? `${beans[selection.bean].name} · ${selection.flavor}. Drag the jar to the hopper or tap the hopper.`
    : jarPrompt > 0 ? 'Choose a coffee bean jar to get started.' : ''

  function beginLightPull(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0) return
    lightPull.current = { pointer: event.pointerId, y: event.clientY }
    setFlowerPull(0)
    setPetalStart(null)
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function flowerTravel(deltaY: number) {
    const sceneHeight = svg.current?.getBoundingClientRect().height || canvas.height
    return Math.max(0, Math.min(16, deltaY * canvas.height / (sceneHeight * flowerScale) * .75))
  }

  function moveLightPull(event: PointerEvent<HTMLButtonElement>) {
    const pull = lightPull.current
    if (pull?.pointer === event.pointerId) setFlowerPull(flowerTravel(event.clientY - pull.y))
  }

  function endLightPull(event: PointerEvent<HTMLButtonElement>, canceled = false) {
    const pull = lightPull.current
    if (!pull || pull.pointer !== event.pointerId) return
    lightPull.current = null
    setFlowerPull(null)
    const deltaY = event.clientY - pull.y
    if (!canceled && deltaY >= 7) {
      setLightsOn(on => !on)
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setPetalStart(flowerTravel(deltaY))
    }
  }

  return <main style={style} className="cafe" data-lights-on={lightsOn}>
    <h1 className="visually-hidden">Bloom &amp; Brew — JUSTILL’S COFFEE BOX，ONE JAR AT A TIME</h1>
    <div className="cafe-stage">
      <svg ref={svg} className="cafe-scene" viewBox={`0 0 ${canvas.width} ${canvas.height}`}
        role="img" aria-labelledby="cafe-title">
        <title id="cafe-title">The Bloom &amp; Brew café</title>
        <defs>
          <GrainPattern/>
          <GinghamPattern id="jar-gingham" size={28}/>
          <GinghamPattern id="cloth-gingham" size={35.5} offset={-12}/>
          <GinghamPattern id="cloth-top-gingham" size={35.5} offset={-12} projection="matrix(1 0 -.28 .56 -4.2 -6.6)"/>
          <linearGradient id="brew-wave" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={waveY - 22} y2={waveY + 86}>
            <stop stopColor={palette.brewWave} stopOpacity=".1"/>
            <stop offset=".3" stopColor={palette.brewWave}/>
            <stop offset="1" stopColor={palette.brewedPaper}/>
          </linearGradient>
        </defs>
        {frame.field > 0 && frame.field < 1 && <path data-brew-wave={frame.field}
          d={`M0 ${waveY}Q188 ${waveY - 48} 378 ${waveY}T756 ${waveY}T1134 ${waveY}T1512 ${waveY}V974H0Z`}
          fill="url(#brew-wave)"/>}
        <Scene items={[
          ...scene,
          { name: 'flower-cup', placement: layout.flowers,
            art: <FlowerCup pull={flowerPull} petalStart={petalStart} onPetalEnd={() => setPetalStart(null)}/> },
          { name: 'left-light', placement: layout.leftLight, art: <PendantLight lit={lightsOn}/> },
          { name: 'right-light', placement: layout.rightLight, art: <PendantLight lit={lightsOn}/> },
          ...beanNames.map(bean => ({
            name: bean, placement: layout[bean],
            art: <g className="jar-art" data-raised={hovered === bean && !busy && !airborne}
              opacity={airborne === bean ? 0 : 1}>
                <g key={jarPrompt} className={jarPrompt ? 'jar-nudge' : undefined}>
                  <CoffeeBeanJar bean={bean}/>
                </g>
              </g>,
          })),
          { name: 'espresso-machine', placement: layout.machine,
            art: <EspressoMachine pressure={frame.phase === 'pour' ? 31 + 36 * frame.stream : undefined}/> },
          { name: 'glass-coffee-cup', placement: layout.glass,
            art: <GlassCoffeeCup level={frame.fill}/> },
        ]}/>
        {frame.stream > 0 && frame.arrival > 0 && <path
          d={`M801 585Q803 606 801 ${585 + (86 - 32 * frame.fill) * frame.arrival}`}
          stroke={palette.coffee} strokeWidth="3" strokeLinecap="round" fill="none" opacity={frame.stream}/>}
        {jar && airborne && <g transform={`translate(${jar.x} ${jar.y}) rotate(${frame.jar?.angle ?? 0} 39 10)`}>
          <CoffeeBeanJar bean={airborne}/>
        </g>}
        {frame.jar && frame.jar.angle > 65 && [0, 1, 2].map(i => <ellipse key={i}
          cx={hopperTarget.x + i * 7 - 7} cy={hopperTarget.y - 22 + i * 7} rx="2.4" ry="4"
          transform={`rotate(24 ${hopperTarget.x + i * 7 - 7} ${hopperTarget.y - 22 + i * 7})`}
          fill={palette.coffee}/>)}
        <Texture/>
      </svg>
      {beanNames.map(bean => {
        const [x, y] = layout[bean]
        return <button key={bean} type="button" className="scene-control jar-control"
          style={buttonRect(x - 2, y - 3, 81, 116)} disabled={busy}
          aria-label={`Choose ${beans[bean].name} coffee beans`} aria-pressed={selection?.bean === bean}
          onMouseEnter={() => setHovered(bean)} onMouseLeave={() => setHovered(null)}
          onFocus={() => setHovered(bean)} onBlur={() => setHovered(null)}
          onPointerDown={event => beginDrag(event, bean)} onPointerMove={moveDrag}
          onPointerUp={endDrag} onPointerCancel={event => endDrag(event, true)}
          onLostPointerCapture={event => endDrag(event, true)}
          onClick={event => {
            if (suppressedClick.current && event.detail !== 0) { suppressedClick.current = false; return }
            chooseBean(bean, event.currentTarget)
          }}/>
      })}
      <button ref={hopper} type="button" className="scene-control hopper-control"
        data-drop={Boolean(moving)} style={buttonRect(hopperX - 8, hopperY - 7, 153, 83)}
        aria-label="Pour selected beans into the hopper" disabled={!selection || frame.phase !== 'idle'}
        onClick={pourSelected}/>
      <button type="button" className="scene-control" style={buttonRect(layout.start[0], layout.start[1], 347, 75)}
        aria-label="Let’s make coffee!" onClick={startAgain} disabled={busy}/>
      <button type="button" className="scene-control flower-light-control"
        style={buttonRect(flowerX + 186 * flowerScale, flowerY + 132 * flowerScale, 58 * flowerScale, 69 * flowerScale)}
        aria-label="Café pendant lights" aria-pressed={lightsOn}
        onPointerDown={beginLightPull} onPointerMove={moveLightPull} onPointerUp={endLightPull}
        onPointerCancel={event => endLightPull(event, true)}
        onLostPointerCapture={event => endLightPull(event, true)}
        onClick={event => { if (event.detail === 0) setLightsOn(on => !on) }}/>
      {status && <p className="brew-status" role="status">{status}</p>}
    </div>
    <footer className="cafe-credit">Copyright © <span>justill</span></footer>
    <dialog ref={dialog} className="flavor-dialog" aria-labelledby="flavor-title"
      onCancel={event => { event.preventDefault(); closeDialog() }}>
      {inspected && <>
        <button className="flavor-close" type="button" aria-label="Close flavor choices" onClick={() => closeDialog()}>×</button>
        <p className="flavor-origin">{beans[inspected].name}</p>
        <h2 id="flavor-title">{inspected === 'ethiopia' ? 'Choose a dictation mode' : 'Choose a flavor'}</h2>
        {inspected === 'ethiopia' && <p>Choose a practice mode. Brew your coffee to open the notebook.</p>}
        {inspected === 'colombia' && <p>Choose a gesture activity.</p>}
        <div className="flavor-choices">
          {inspected === 'ethiopia'
            ? dictationOptions.map(mode => <button key={mode} type="button" onClick={() =>
              confirmSelection({ bean: 'ethiopia', mode, flavor: dictationModes[mode].label })}>
              {dictationModes[mode].label}
            </button>)
            : flavors[inspected].map(flavor => <button key={flavor} type="button" onClick={() =>
              confirmSelection({ bean: inspected, flavor })} lang={inspected === 'colombia' ? 'zh-CN' : undefined}>{flavor}</button>)}
        </div>
      </>}
    </dialog>
    <div ref={brewCover} aria-hidden="true" className="brew-cover" style={{ background: palette.coffee }}/>
  </main>
}
