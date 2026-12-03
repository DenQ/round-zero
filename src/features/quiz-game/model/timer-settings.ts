import { useEffect, useState } from 'react'

export const QUESTION_SECONDS_STORAGE_KEY = 'quiz.questionSeconds.v1'
export const TIMER_PAUSE_STORAGE_KEY = 'quiz.timerPauseEnabled.v1'
export const TIMER_SETTINGS_EVENT = 'quiz-timer-settings'

export const DEFAULT_QUESTION_SECONDS = 120
export const MIN_QUESTION_SECONDS = 15
export const MAX_QUESTION_SECONDS = 600

export function readQuestionSeconds(): number {
  try {
    const stored = localStorage.getItem(QUESTION_SECONDS_STORAGE_KEY)
    if (stored === null) {
      return DEFAULT_QUESTION_SECONDS
    }

    return clampQuestionSeconds(Number(stored))
  } catch {
    return DEFAULT_QUESTION_SECONDS
  }
}

export function writeQuestionSeconds(seconds: number): void {
  localStorage.setItem(QUESTION_SECONDS_STORAGE_KEY, String(clampQuestionSeconds(seconds)))
  window.dispatchEvent(new Event(TIMER_SETTINGS_EVENT))
}

export function readTimerPauseEnabled(): boolean {
  try {
    const stored = localStorage.getItem(TIMER_PAUSE_STORAGE_KEY)
    if (stored === null) {
      return true
    }

    return stored !== '0'
  } catch {
    return true
  }
}

export function writeTimerPauseEnabled(enabled: boolean): void {
  localStorage.setItem(TIMER_PAUSE_STORAGE_KEY, enabled ? '1' : '0')
  window.dispatchEvent(new Event(TIMER_SETTINGS_EVENT))
}

export function clampQuestionSeconds(seconds: number): number {
  if (!Number.isInteger(seconds)) {
    return DEFAULT_QUESTION_SECONDS
  }

  return Math.min(MAX_QUESTION_SECONDS, Math.max(MIN_QUESTION_SECONDS, seconds))
}

export function useTimerSettings() {
  const [questionSeconds, setQuestionSecondsState] = useState(readQuestionSeconds)
  const [pauseEnabled, setPauseEnabledState] = useState(readTimerPauseEnabled)

  useEffect(() => {
    const sync = () => {
      setQuestionSecondsState(readQuestionSeconds())
      setPauseEnabledState(readTimerPauseEnabled())
    }

    window.addEventListener(TIMER_SETTINGS_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(TIMER_SETTINGS_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const setQuestionSeconds = (seconds: number) => {
    writeQuestionSeconds(seconds)
    setQuestionSecondsState(readQuestionSeconds())
  }

  const setPauseEnabled = (enabled: boolean) => {
    writeTimerPauseEnabled(enabled)
    setPauseEnabledState(enabled)
  }

  return { questionSeconds, setQuestionSeconds, pauseEnabled, setPauseEnabled }
}
