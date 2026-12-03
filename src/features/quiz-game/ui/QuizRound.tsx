import Alert from '@mui/material/Alert'
import Stack from '@mui/material/Stack'
import { useTranslation } from 'react-i18next'
import type { ActivityPackRef } from '@entities/activity'
import { isQuestionCorrect, QuestionCard, type Question } from '@entities/question'
import { FlagCrookedQuestionButton } from '@features/flag-crooked-question'
import { packLevelLabel, packTopicLabel } from '@shared/lib/packs'
import { useTimerSettings } from '../model/timer-settings'
import { useQuestionTimer } from '../model/useQuestionTimer'
import { GameHeader } from './GameHeader'

type QuizRoundProps = {
  pack: ActivityPackRef
  question: Question
  step: number
  frontierQuestionId: number | null
  timerActive: boolean
  frontierExpired: boolean
  total: number
  selectedIndex: number | null
  revealed: boolean
  timedOut: boolean
  reviewing: boolean
  correctCount: number
  incorrectCount: number
  canGoBack: boolean
  canGoNext: boolean
  onSelect: (optionIndex: number) => void
  onBack: () => void
  onNext: () => void
  onExpire: () => void
}

export function QuizRound({
  pack,
  question,
  step,
  frontierQuestionId,
  timerActive,
  frontierExpired,
  total,
  selectedIndex,
  revealed,
  timedOut,
  reviewing,
  correctCount,
  incorrectCount,
  canGoBack,
  canGoNext,
  onSelect,
  onBack,
  onNext,
  onExpire,
}: QuizRoundProps) {
  const { t } = useTranslation()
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

  return (
    <Stack spacing={2}>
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
        onTogglePause={timer.togglePause}
        onBack={onBack}
        onNext={onNext}
      />

      <QuestionCard
        question={question}
        index={step}
        topicLabel={packTopicLabel(pack, t)}
        levelLabel={packLevelLabel(pack, t)}
        selectedIndex={selectedIndex}
        revealed={revealed}
        onSelect={onSelect}
        headerEnd={<FlagCrookedQuestionButton question={question} pack={pack} />}
      />

      {revealed ? (
        <Alert severity={isCorrect ? 'success' : 'error'}>
          {isCorrect ? t('quiz.game.correct') : timedOut ? t('quiz.game.timedOut') : t('quiz.game.incorrect')}
        </Alert>
      ) : null}
    </Stack>
  )
}
