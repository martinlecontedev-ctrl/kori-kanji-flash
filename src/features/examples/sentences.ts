import { useEffect, useState } from 'react'

export interface Sentence {
  jp: string
  en: string
}

type SentenceMap = Record<string, Sentence[]>

// Session cache — the JSON chunk is dynamic-imported once per page load.
let cache: Promise<SentenceMap> | null = null
function load(): Promise<SentenceMap> {
  if (!cache) {
    cache = import('@/data/sentences.json').then((m) => m.default as SentenceMap)
  }
  return cache
}

export function useSentences(character: string): Sentence[] | null {
  const [items, setItems] = useState<Sentence[] | null>(null)
  useEffect(() => {
    let cancelled = false
    load().then((map) => {
      if (!cancelled) setItems(map[character] ?? [])
    })
    return () => {
      cancelled = true
    }
  }, [character])
  return items
}
