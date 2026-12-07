import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'

export const PENALTY_MS = 10_000
const TICK_MS = 250

export type QuestionTimerPhase = 'running' | 'penalty' | 'paused' | 'stopped'
type TimerMode = 'main' | 'penalty'

type Clock = {
  mode: TimerMode
  remainingMs: number
  deadline: number
  paused: boolean
}

type QuestionTimerOptions = {
  questionKey: number | null
  durationMs: number
  active: boolean
  expired: boolean
  pauseEnabled: boolean
  onExpire: () => void
}

export function useQuestionTimer({
  questionKey,
  durationMs,
  active,
  expired,
  pauseEnabled,
  onExpire,
}: QuestionTimerOptions) {
  const onExpireRef = useRef(onExpire)
  const durationRef = useRef(durationMs)
  const pauseEnabledRef = useRef(pauseEnabled)
  const questionKeyRef = useRef<number | null>(null)
  const wasActiveRef = useRef(false)
  const clockRef = useRef<Clock>({
    mode: 'main',
    remainingMs: durationMs,
    deadline: 0,
    paused: false,
  })
  const [snapshot, setSnapshot] = useState<{ remainingMs: number; mode: TimerMode; paused: boolean }>({
    remainingMs: durationMs,
    mode: 'main',
    paused: false,
  })

  useEffect(() => {
    onExpireRef.current = onExpire
    pauseEnabledRef.current = pauseEnabled
  }, [onExpire, pauseEnabled])

  useLayoutEffect(() => {
    durationRef.current = durationMs
    const resuming = active && !wasActiveRef.current
    wasActiveRef.current = active

    if (questionKey === null) {
      return
    }

    if (!active) {
      if (questionKeyRef.current !== questionKey) {
        questionKeyRef.current = questionKey
        const remainingMs = expired ? 0 : durationRef.current
        const mode: TimerMode = expired ? 'penalty' : 'main'
        clockRef.current = { mode, remainingMs, deadline: 0, paused: false }
        setSnapshot({ remainingMs, mode, paused: false })
      }
      return
    }

    if (questionKeyRef.current === questionKey && clockRef.current.deadline !== 0) {
      const clock = clockRef.current
      if (resuming && !clock.paused) {
        clock.deadline = performance.now() + clock.remainingMs
      }
      return
    }

    const remainingMs = durationRef.current
    questionKeyRef.current = questionKey
    clockRef.current = {
      mode: 'main',
      remainingMs,
      deadline: performance.now() + remainingMs,
      paused: false,
    }
    setSnapshot({ remainingMs, mode: 'main', paused: false })
  }, [active, durationMs, expired, questionKey])

  useEffect(() => {
    if (!active || pauseEnabled || !clockRef.current.paused) {
      return
    }

    const clock = clockRef.current
    clock.paused = false
    clock.deadline = performance.now() + clock.remainingMs
    setSnapshot({ remainingMs: clock.remainingMs, mode: clock.mode, paused: false })
  }, [active, pauseEnabled])

  useEffect(() => {
    if (!active || questionKey === null || snapshot.paused) {
      return
    }

    const tick = () => {
      const clock = clockRef.current
      if (clock.paused) {
        return
      }

      const left = Math.max(0, clock.deadline - performance.now())
      if (left > 0) {
        clock.remainingMs = left
        setSnapshot({ remainingMs: left, mode: clock.mode, paused: false })
        return
      }

      if (clock.mode === 'main') {
        clock.mode = 'penalty'
        clock.remainingMs = PENALTY_MS
        clock.deadline = performance.now() + PENALTY_MS
        setSnapshot({ remainingMs: PENALTY_MS, mode: 'penalty', paused: false })
        return
      }

      clock.remainingMs = 0
      setSnapshot({ remainingMs: 0, mode: 'penalty', paused: false })
      onExpireRef.current()
    }

    const id = window.setInterval(tick, TICK_MS)
    tick()
    return () => window.clearInterval(id)
  }, [active, questionKey, snapshot.paused])

  const togglePause = useCallback(() => {
    if (!pauseEnabledRef.current || !active) {
      return
    }

    const clock = clockRef.current
    if (clock.paused) {
      clock.paused = false
      clock.deadline = performance.now() + clock.remainingMs
      setSnapshot({ remainingMs: clock.remainingMs, mode: clock.mode, paused: false })
      return
    }

    clock.remainingMs = Math.max(0, clock.deadline - performance.now())
    clock.paused = true
    setSnapshot({ remainingMs: clock.remainingMs, mode: clock.mode, paused: true })
  }, [active])

  const phase: QuestionTimerPhase = !active
    ? 'stopped'
    : snapshot.paused
      ? 'paused'
      : snapshot.mode === 'penalty'
        ? 'penalty'
        : 'running'

  return {
    remainingMs: snapshot.remainingMs,
    phase,
    mode: snapshot.mode,
    togglePause,
  }
}

export function formatQuestionTime(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}s`
}
