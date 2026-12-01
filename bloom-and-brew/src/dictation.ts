/// <reference types="vite/client" />

export const dictationModes = {
  'words-10': { label: '10 New Words', count: 10 },
  'words-15': { label: '15 New Words', count: 15 },
  'words-20': { label: '20 New Words', count: 20 },
  paragraph: { label: 'Paragraph Dictation', count: null },
} as const

export type DictationMode = keyof typeof dictationModes
export const dictationOptions = Object.keys(dictationModes) as DictationMode[]

export function dictationUrl(mode: DictationMode) {
  const notebookPath = import.meta.env.VITE_ORIGINAL_DICTATION_PATH
  return notebookPath ? `${notebookPath}?mode=${mode}` : `?page=english-dictation&mode=${mode}`
}

export function selectedDictationMode() {
  const params = new URLSearchParams(window.location.search)
  if (params.get('page') !== 'english-dictation') return null
  const mode = params.get('mode')
  return dictationOptions.find(option => option === mode) ?? 'words-10'
}
