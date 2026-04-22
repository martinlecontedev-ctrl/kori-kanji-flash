import { useEffect, useState } from 'react'

export interface Compound {
  written: string
  reading: string
  gloss: string
}

type CompoundMap = Record<string, Compound[]>

// Session cache — the JSON chunk is dynamic-imported once per page load.
let cache: Promise<CompoundMap> | null = null
function load(): Promise<CompoundMap> {
  if (!cache) {
    cache = import('@/data/compounds.json').then((m) => m.default as CompoundMap)
  }
  return cache
}

export function useCompounds(character: string): Compound[] | null {
  const [items, setItems] = useState<Compound[] | null>(null)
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
