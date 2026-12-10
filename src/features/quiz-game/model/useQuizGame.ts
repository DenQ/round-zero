import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ActivityPackRef } from '@entities/activity'
import { recordAnswer, useActivity } from '@entities/activity'
import { getScopeKey } from '@shared/config/catalog'
import type { QuizScope } from '@shared/config/catalog'
import { ensureRatingBackfill, recordRating } from '@entities/rating'
import { isQuestionCorrect, type Question, type QuestionType } from '@entities/question'
import {
  readSavedGame,
  removeSavedGame,
  saveGame,
  shouldResumeOnMount,
  type SavedAnswer,
  type SavedGame,
} from '@entities/saved-game'
import { resolveRoundSize, type RoundSize } from './constants'
import { filterQuestions } from './filterQuestions'
import { pickQuestions } from './pickQuestions'
import { filterByPoolMode, type QuizPoolMode } from './pool-mode'
import { readPoolMode, writePoolMode } from './pool-mode-storage'
import { rehydrateSavedGame } from './rehydrate'
import { readRoundSize, writeRoundSize } from './round-size-storage'
import { readTypeFilter, writeTypeFilter } from './type-filter-storage'
import { toggleQuestionTypes } from './toggleQuestionTypes'

type PlayingState = {
  phase: 'playing' | 'result'
  round: Question[]
  step: number
  view: number
  selectedIndex: number | null
  expired: boolean
  answers: SavedAnswer[]
}

type GameState = { phase: 'idle' } | PlayingState

const idleState: GameState = { phase: 'idle' }

export function useQuizGame(
  questions: Question[],
  scope: QuizScope,
  packById: ReadonlyMap<number, ActivityPackRef>,
) {
  const [state, setState] = useState<GameState>(() => createInitialState(questions, scope))
  const [sourceQuestions, setSourceQuestions] = useState(questions)
  const [roundSize, setRoundSizeState] = useState<RoundSize>(readRoundSize)
  const [typeFilter, setTypeFilter] = useState<QuestionType[]>(readTypeFilter)
  const [poolMode, setPoolModeState] = useState<QuizPoolMode>(readPoolMode)
  const stateRef = useRef(state)
  const activity = useActivity()
  const typed = filterQuestions(questions, typeFilter)
  const pool = filterByPoolMode(typed, poolMode, activity)
  const resolvedRoundSize = resolveRoundSize(roundSize, pool.length)
  const scopeKey = getScopeKey(scope)

  if (sourceQuestions !== questions) {
    setSourceQuestions(questions)
    setState(idleState)
  }

  useLayoutEffect(() => {
    stateRef.current = state
  })

  const toggleTypeFilter = useCallback((clicked: QuestionType | 'all') => {
    setTypeFilter((current) => {
      const next = toggleQuestionTypes(current, clicked)
      writeTypeFilter(next)
      return next
    })
  }, [])

  const setRoundSize = useCallback((size: RoundSize) => {
    writeRoundSize(size)
    setRoundSizeState(size)
  }, [])

  const setPoolMode = useCallback((mode: QuizPoolMode) => {
    writePoolMode(mode)
    setPoolModeState(mode)
  }, [])

  const commit = useCallback(
    (next: GameState) => {
      stateRef.current = next
      setState(next)
      if (next.phase === 'playing') {
        saveGame(scope, toSavedGame(next))
        return
      }

      if (next.phase === 'result') {
        removeSavedGame(scope)
      }
    },
    [scope],
  )

  const backToPack = useCallback(() => {
    commit(idleState)
  }, [commit])

  const start = useCallback(() => {
    if (pool.length === 0 || resolvedRoundSize < 1) {
      return
    }

    commit({
      phase: 'playing',
      round: pickQuestions(pool, resolvedRoundSize),
      step: 0,
      view: 0,
      selectedIndex: null,
      expired: false,
      answers: [],
    })
  }, [commit, pool, resolvedRoundSize])

  const resume = useCallback(() => {
    const saved = readSavedGame(scope)
    if (!saved) {
      return
    }

    const resumed = rehydrateSavedGame(saved, questions)
    if (!resumed) {
      removeSavedGame(scope)
      return
    }

    const next: GameState = { phase: 'playing', ...resumed }
    stateRef.current = next
    setState(next)
  }, [scope, questions])

  const select = useCallback(
    (optionIndex: number) => {
      const current = stateRef.current
      if (
        current.phase !== 'playing' ||
        current.view !== current.step ||
        current.selectedIndex !== null ||
        current.expired
      ) {
        return
      }

      commit({ ...current, selectedIndex: optionIndex })
    },
    [commit],
  )

  const undo = useCallback(() => {
    const current = stateRef.current
    if (current.phase !== 'playing' || current.view !== current.step || current.selectedIndex === null) {
      return
    }

    commit({ ...current, selectedIndex: null })
  }, [commit])

  const back = useCallback(() => {
    const current = stateRef.current
    if (current.phase !== 'playing' || current.view <= 0) {
      return
    }

    commit({ ...current, view: current.view - 1 })
  }, [commit])

  const expire = useCallback(() => {
    const current = stateRef.current
    if (current.phase !== 'playing' || current.selectedIndex !== null || current.expired) {
      return
    }

    commit({ ...current, expired: true })
  }, [commit])

  const next = useCallback(() => {
    const current = stateRef.current
    if (current.phase !== 'playing') {
      return
    }

    if (current.view < current.step) {
      commit({ ...current, view: current.view + 1 })
      return
    }

    if (current.selectedIndex === null && !current.expired) {
      return
    }

    const question = current.round[current.step]
    if (!question) {
      return
    }

    const selectedIndex = current.selectedIndex
    const correct = selectedIndex === null ? false : isQuestionCorrect(question, selectedIndex)
    const leaf = packById.get(question.id)
    if (leaf) {
      ensureRatingBackfill()
      recordAnswer({
        questionId: question.id,
        correct,
        pack: leaf,
      })
      recordRating({ correct, level: leaf.level })
    }

    const answers = [
      ...current.answers,
      selectedIndex === null
        ? { questionId: question.id, selectedIndex: null, timedOut: true as const }
        : { questionId: question.id, selectedIndex },
    ]

    if (current.step + 1 >= current.round.length) {
      commit({
        ...current,
        phase: 'result',
        answers,
      })
      return
    }

    const step = current.step + 1
    commit({
      ...current,
      step,
      view: step,
      selectedIndex: null,
      expired: false,
      answers,
    })
  }, [commit, packById])

  useEffect(() => {
    const saved = readSavedGame(scope)
    if (saved && !rehydrateSavedGame(saved, questions)) {
      removeSavedGame(scope)
    }
  }, [scope, scopeKey, questions])

  if (state.phase === 'idle') {
    return {
      phase: 'idle' as const,
      questionCount: questions.length,
      typed,
      pool,
      poolMode,
      setPoolMode,
      roundSize,
      resolvedRoundSize,
      setRoundSize,
      typeFilter,
      toggleTypeFilter,
      start,
      resume,
    }
  }

  if (state.phase === 'result') {
    return {
      phase: 'result' as const,
      score: countScore(state.round, state.answers),
      total: state.round.length,
      canReplay: pool.length > 0,
      start,
      backToPack,
    }
  }

  const reviewing = state.view < state.step
  const question = state.round[state.view] ?? null
  const frontier = state.round[state.step] ?? null
  const pastAnswer = reviewing ? (state.answers[state.view] ?? null) : null
  const selectedIndex = pastAnswer ? pastAnswer.selectedIndex : state.selectedIndex
  const revealed = pastAnswer !== null || state.selectedIndex !== null || state.expired
  const timedOut = pastAnswer ? pastAnswer.timedOut === true : state.expired && state.selectedIndex === null
  const tally = countRound(state.round, state.answers, state.step, state.selectedIndex, state.expired)

  return {
    phase: 'playing' as const,
    question,
    step: state.view,
    frontierQuestionId: frontier?.id ?? null,
    timerActive: frontier !== null && state.selectedIndex === null && !state.expired,
    frontierExpired: state.expired && state.selectedIndex === null,
    total: state.round.length,
    selectedIndex,
    revealed,
    timedOut,
    reviewing,
    correctCount: tally.correct,
    incorrectCount: tally.incorrect,
    canGoBack: state.view > 0,
    canGoNext: reviewing || state.selectedIndex !== null || state.expired,
    canUndo: !reviewing && state.selectedIndex !== null,
    select,
    undo,
    back,
    next,
    expire,
  }
}

function createInitialState(questions: Question[], scope: QuizScope): GameState {
  if (!shouldResumeOnMount(scope)) {
    return idleState
  }

  const saved = readSavedGame(scope)
  if (!saved) {
    return idleState
  }

  const resumed = rehydrateSavedGame(saved, questions)
  if (!resumed) {
    return idleState
  }

  return { phase: 'playing', ...resumed }
}

function toSavedGame(state: PlayingState): SavedGame {
  return {
    questionIds: state.round.map((question) => question.id),
    step: state.step,
    selectedIndex: state.selectedIndex,
    answers: state.answers,
    updatedAt: Date.now(),
    ...(state.expired ? { expired: true } : {}),
  }
}

function countRound(
  round: Question[],
  answers: SavedAnswer[],
  step: number,
  selectedIndex: number | null,
  expired: boolean,
): { correct: number; incorrect: number } {
  const graded = [...answers]
  const question = round[step]
  if (question && selectedIndex !== null) {
    graded.push({ questionId: question.id, selectedIndex })
  } else if (question && expired) {
    graded.push({ questionId: question.id, selectedIndex: null, timedOut: true })
  }

  const correct = countScore(round, graded)
  return { correct, incorrect: graded.length - correct }
}

function countScore(round: Question[], answers: SavedAnswer[]): number {
  return answers.reduce((score, answer) => {
    const question = round.find((item) => item.id === answer.questionId)
    if (
      !question ||
      answer.timedOut ||
      answer.selectedIndex === null ||
      !isQuestionCorrect(question, answer.selectedIndex)
    ) {
      return score
    }

    return score + 1
  }, 0)
}
