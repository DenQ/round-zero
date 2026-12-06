import { useEffect, useState } from 'react'

export const ROUND_LAYOUT_STORAGE_KEY = 'quiz.roundLayout.v1'
export const ROUND_LAYOUT_EVENT = 'quiz-round-layout'

export type RoundLayout = 'single' | 'split'

const DEFAULT_ROUND_LAYOUT: RoundLayout = 'split'

export function readRoundLayout(): RoundLayout {
  try {
    const stored = localStorage.getItem(ROUND_LAYOUT_STORAGE_KEY)
    if (stored === 'single' || stored === 'split') {
      return stored
    }

    return DEFAULT_ROUND_LAYOUT
  } catch {
    return DEFAULT_ROUND_LAYOUT
  }
}

export function writeRoundLayout(layout: RoundLayout): void {
  localStorage.setItem(ROUND_LAYOUT_STORAGE_KEY, layout)
  window.dispatchEvent(new Event(ROUND_LAYOUT_EVENT))
}

export function useRoundLayout() {
  const [layout, setLayoutState] = useState(readRoundLayout)

  useEffect(() => {
    const sync = () => setLayoutState(readRoundLayout())

    window.addEventListener(ROUND_LAYOUT_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(ROUND_LAYOUT_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const setLayout = (next: RoundLayout) => {
    writeRoundLayout(next)
    setLayoutState(next)
  }

  return { layout, setLayout }
}
