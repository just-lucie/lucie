import { useEffect } from 'react'
import { flavors } from '../brewing'
import { beans } from './Shelf'

type ResultBean = keyof typeof flavors
type Result = { bean: ResultBean; flavor: string }

export function brewResultUrl(result: Result) {
  return `?${new URLSearchParams({ page: 'brew-result', bean: result.bean, flavor: result.flavor })}`
}

export function selectedBrewResult(): Result | null {
  const params = new URLSearchParams(window.location.search)
  if (params.get('page') !== 'brew-result') return null

  const bean = params.get('bean')
  const flavor = params.get('flavor')
  if (!bean || !flavor || !Object.hasOwn(flavors, bean)) return null

  const resultBean = bean as ResultBean
  return flavors[resultBean].includes(flavor) ? { bean: resultBean, flavor } : null
}

export function BrewResult({ bean, flavor }: Result) {
  const origin = bean[0].toUpperCase() + bean.slice(1)
  useEffect(() => {
    document.title = `${origin} · Bloom & Brew`
  }, [origin])

  return <main className="dictation-page">
    <header className="dictation-header">
      <a href="./">← Back to Bloom &amp; Brew</a>
      <p>{beans[bean].name} · JUSTILL’S COFFEE BOX</p>
      <h1>{origin}</h1>
    </header>
    <section className="dictation-paper brew-result" aria-labelledby="brew-result-title">
      <h2 id="brew-result-title">Your coffee is ready.</h2>
      <p>Selected flavor: {flavor}</p>
    </section>
  </main>
}
