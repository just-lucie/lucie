import { useEffect, useState } from 'react'
import { dictationModes, dictationOptions, dictationUrl } from '../dictation'
import type { DictationMode } from '../dictation'

const vocabulary = [
  'aroma', 'harvest', 'orchard', 'breeze', 'lantern',
  'whisper', 'cinnamon', 'meadow', 'pebble', 'curiosity',
  'journey', 'sunlight', 'envelope', 'practice', 'reflection',
  'patience', 'delicate', 'rhythm', 'wander', 'treasure',
]

const paragraph = 'A quiet morning begins with a cup of coffee. I open my notebook and write down a new idea.'

export function DictationNotebook({ mode }: { mode: DictationMode }) {
  const { label, count } = dictationModes[mode]
  const prompts = count === null ? [paragraph] : vocabulary.slice(0, count)
  const [index, setIndex] = useState(0)
  const [answer, setAnswer] = useState('')
  const [revealed, setRevealed] = useState(false)
  const [audioError, setAudioError] = useState(false)
  const [finished, setFinished] = useState(false)

  useEffect(() => {
    document.title = `${label} · English Dictation Notebook · Bloom & Brew`
    return () => window.speechSynthesis?.cancel()
  }, [label])

  function listen() {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      setAudioError(true)
      return
    }
    const prompt = new SpeechSynthesisUtterance(prompts[index])
    prompt.lang = 'en-US'
    prompt.rate = .82
    prompt.onerror = event => {
      if (event.error !== 'interrupted' && event.error !== 'canceled') setAudioError(true)
    }
    setAudioError(false)
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(prompt)
  }

  function advance() {
    window.speechSynthesis?.cancel()
    if (index === prompts.length - 1) {
      setFinished(true)
      return
    }
    setIndex(index + 1)
    setAnswer('')
    setRevealed(false)
    setAudioError(false)
  }

  return <main className="dictation-page">
    <header className="dictation-header">
      <a href="./">← Back to Bloom &amp; Brew</a>
      <p>ETHIOPIA · JUSTILL’S COFFEE BOX</p>
      <h1>English Dictation Notebook</h1>
    </header>
    <nav aria-label="Dictation modes" className="dictation-modes">
      {dictationOptions.map(option => <a key={option} href={dictationUrl(option)}
        aria-current={option === mode ? 'page' : undefined}>{dictationModes[option].label}</a>)}
    </nav>
    <section className="dictation-paper" aria-labelledby="notebook-mode">
      <h2 id="notebook-mode">{label}</h2>
      {finished ? <>
        <p role="status">Practice complete.</p>
        <a href={dictationUrl(mode)}>Practice again</a>
      </> : <>
        <p>{count === null ? 'Listen to the paragraph, then type what you hear.'
          : `Word ${index + 1} of ${count}. Listen, then type the word you hear.`}</p>
        <button type="button" onClick={listen}>Listen</button>
        {audioError && <p role="status">Audio is unavailable. You can reveal the answer to continue.</p>}
        <label htmlFor="dictation-answer">Your answer</label>
        <textarea id="dictation-answer" rows={count === null ? 5 : 2} value={answer}
          autoComplete="off" autoCorrect="off" spellCheck={false} onChange={event => setAnswer(event.target.value)}/>
        <div className="dictation-actions">
          <button type="button" onClick={() => setRevealed(!revealed)}>
            {revealed ? 'Hide answer' : 'Reveal answer'}
          </button>
          <button type="button" onClick={advance}>
            {index === prompts.length - 1 ? 'Finish practice' : 'Next word'}
          </button>
        </div>
        {revealed && <p role="status"><strong>Answer</strong> {prompts[index]}</p>}
      </>}
    </section>
  </main>
}
