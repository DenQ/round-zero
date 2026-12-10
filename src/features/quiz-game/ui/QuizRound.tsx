import Stack from '@mui/material/Stack'
import { useTranslation } from 'react-i18next'
import type { ActivityPackRef } from '@entities/activity'
import { isQuestionCorrect, QuestionCard, type Question } from '@entities/question'
import { FlagCrookedQuestionButton } from '@features/flag-crooked-question'
import type { QuizScope } from '@shared/config/catalog'
import { useContentWide } from '@shared/lib/layout/ContentWideContext'
import { scopeLabel } from '@shared/lib/packs'
import { usePackNavVisible } from '@shared/lib/nav/PackNavVisibleContext'
import { useRoundLayout } from '../model/round-layout'
import { useTimerSettings } from '../model/timer-settings'
import { useQuestionTimer } from '../model/useQuestionTimer'
import { GameHeader } from './GameHeader'
import styles from './QuizRound.module.css'

type QuizRoundProps = {
  scope: QuizScope
  pack: ActivityPackRef
  question: Question
  step: number
  frontierQuestionId: number | null
  timerActive: boolean
  frontierExpired: boolean
  total: number
  selectedIndex: number | null
  revealed: boolean
  reviewing: boolean
  correctCount: number
  incorrectCount: number
  canGoBack: boolean
  canGoNext: boolean
  canUndo: boolean
  onSelect: (optionIndex: number) => void
  onUndo: () => void
  onBack: () => void
  onNext: () => void
  onExpire: () => void
}

export function QuizRound({
  scope,
  pack,
  question,
  step,
  frontierQuestionId,
  timerActive,
  frontierExpired,
  total,
  selectedIndex,
  revealed,
  reviewing,
  correctCount,
  incorrectCount,
  canGoBack,
  canGoNext,
  canUndo,
  onSelect,
  onUndo,
  onBack,
  onNext,
  onExpire,
}: QuizRoundProps) {
  const { t } = useTranslation()
  const packNavVisible = usePackNavVisible()
  const { layout } = useRoundLayout()
  const split = layout === 'split'
  useContentWide(split)
  const timerSettings = useTimerSettings()
  const timer = useQuestionTimer({
    questionKey: frontierQuestionId,
    durationMs: timerSettings.questionSeconds * 1000,
    active: timerActive,
    expired: frontierExpired,
    pauseEnabled: timerSettings.pauseEnabled,
    onExpire,
  })
  const isCorrect = selectedIndex !== null && isQuestionCorrect(question, selectedIndex)
  const contextLabel = packNavVisible ? undefined : scopeLabel(scope, t)
  const header = (
    <GameHeader
      questionId={question.id}
      step={step}
      total={total}
      correctCount={correctCount}
      incorrectCount={incorrectCount}
      pendingCorrect={!reviewing && revealed ? isCorrect : null}
      remainingMs={timer.remainingMs}
      timerPhase={timer.phase}
      timerMode={timer.mode}
      pauseEnabled={timerSettings.pauseEnabled}
      canGoBack={canGoBack}
      canGoNext={canGoNext}
      canUndo={canUndo}
      dense={split}
      onTogglePause={timer.togglePause}
      onUndo={onUndo}
      onBack={onBack}
      onNext={onNext}
    />
  )

  if (!split) {
    return (
      <Stack spacing={2}>
        {header}
        <QuestionCard
          question={question}
          index={step}
          contextLabel={contextLabel}
          selectedIndex={selectedIndex}
          revealed={revealed}
          onSelect={onSelect}
          headerEnd={<FlagCrookedQuestionButton question={question} pack={pack} />}
        />
      </Stack>
    )
  }

  return (
    <div className={styles.round}>
      <div className={styles.split}>
        <div className={styles.body}>
          <QuestionCard question={question} index={step} part="body" />
        </div>
        <div className={styles.side}>
          <div className={styles.heading}>
            <QuestionCard
              question={question}
              index={step}
              part="prompt"
              contextLabel={contextLabel}
              headerEnd={<FlagCrookedQuestionButton question={question} pack={pack} />}
            />
          </div>
          <div className={styles.controls}>{header}</div>
          <div className={styles.answers}>
            <QuestionCard
              question={question}
              index={step}
              part="answers"
              selectedIndex={selectedIndex}
              revealed={revealed}
              onSelect={onSelect}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
