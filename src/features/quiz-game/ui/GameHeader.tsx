import { useRef } from 'react'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import PauseIcon from '@mui/icons-material/Pause'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { useActivity, type QuestionAttempt } from '@entities/activity'
import { formatQuestionTime, type QuestionTimerPhase } from '../model/useQuestionTimer'

const LOG_LIMIT = 10
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/

type GameHeaderProps = {
  questionId: number
  step: number
  total: number
  correctCount: number
  incorrectCount: number
  pendingCorrect: boolean | null
  remainingMs: number
  timerPhase: QuestionTimerPhase
  timerMode: 'main' | 'penalty'
  pauseEnabled: boolean
  canGoBack: boolean
  canGoNext: boolean
  onTogglePause: () => void
  onBack: () => void
  onNext: () => void
}

export function GameHeader({
  questionId,
  step,
  total,
  correctCount,
  incorrectCount,
  pendingCorrect,
  remainingMs,
  timerPhase,
  timerMode,
  pauseEnabled,
  canGoBack,
  canGoNext,
  onTogglePause,
  onBack,
  onNext,
}: GameHeaderProps) {
  const { t, i18n } = useTranslation()
  const activity = useActivity()
  const pendingStamp = useRef<{ key: string; at: string } | null>(null)
  const history = activity.byQuestion[questionId]?.log ?? []
  const pending = pendingAttempt(questionId, pendingCorrect, pendingStamp)
  const log = (pending ? [...history, pending] : history).slice(-LOG_LIMIT)
  const locale = i18n.language.startsWith('ru') ? 'ru' : 'en'

  return (
    <Stack
      component="header"
      direction="row"
      spacing={1.5}
      sx={{
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        px: 2,
        py: 1.25,
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 1,
      }}
    >
      <Stack
        direction="row"
        spacing={1.5}
        aria-live="polite"
        sx={{ alignItems: 'center', flexWrap: 'wrap', minWidth: 0 }}
      >
      <Typography variant="body1" sx={{ fontVariantNumeric: 'tabular-nums' }}>
        {t('quiz.game.progress', { current: step + 1, total })}
      </Typography>
      <Separator />
      <Typography variant="body1" sx={{ fontVariantNumeric: 'tabular-nums' }}>
        {t('quiz.game.headerScore', {
          correct: correctCount,
          errors: t('quiz.game.errorCount', { count: incorrectCount }),
        })}
      </Typography>
      {log.length > 0 ? (
        <>
          <Separator />
          <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
            <Typography variant="body1">{t('quiz.game.log')}:</Typography>
            <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
              {log.map((attempt, index) => (
                <AttemptMark key={`${attempt.at}-${index}`} attempt={attempt} locale={locale} />
              ))}
            </Stack>
          </Stack>
        </>
      ) : null}
      </Stack>
      <RoundControls
        remainingMs={remainingMs}
        timerPhase={timerPhase}
        timerMode={timerMode}
        pauseEnabled={pauseEnabled}
        canGoBack={canGoBack}
        canGoNext={canGoNext}
        onTogglePause={onTogglePause}
        onBack={onBack}
        onNext={onNext}
      />
    </Stack>
  )
}

function RoundControls({
  remainingMs,
  timerPhase,
  timerMode,
  pauseEnabled,
  canGoBack,
  canGoNext,
  onTogglePause,
  onBack,
  onNext,
}: {
  remainingMs: number
  timerPhase: QuestionTimerPhase
  timerMode: 'main' | 'penalty'
  pauseEnabled: boolean
  canGoBack: boolean
  canGoNext: boolean
  onTogglePause: () => void
  onBack: () => void
  onNext: () => void
}) {
  const { t } = useTranslation()
  const paused = timerPhase === 'paused'
  const penalty = timerMode === 'penalty'
  const timeLabel = t('quiz.game.timeLeft', { time: formatQuestionTime(remainingMs) })

  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: 'center', ml: 'auto' }}>
      <Typography
        variant="body1"
        aria-label={timeLabel}
        color={penalty ? 'error.main' : 'text.primary'}
        sx={{ fontVariantNumeric: 'tabular-nums', minWidth: '6.5ch' }}
      >
        {formatQuestionTime(remainingMs)}
      </Typography>
      {penalty && timerPhase !== 'stopped' ? (
        <Typography variant="body2" color="error.main">
          {t('quiz.game.penalty')}
        </Typography>
      ) : null}
      {pauseEnabled ? (
        <Tooltip title={paused ? t('quiz.game.resume') : t('quiz.game.pause')} arrow>
          <span>
            <IconButton
              aria-label={paused ? t('quiz.game.resume') : t('quiz.game.pause')}
              onClick={onTogglePause}
              disabled={timerPhase === 'stopped'}
            >
              {paused ? <PlayArrowIcon /> : <PauseIcon />}
            </IconButton>
          </span>
        </Tooltip>
      ) : null}
      <Tooltip title={t('quiz.game.back')} arrow>
        <span>
          <IconButton aria-label={t('quiz.game.back')} onClick={onBack} disabled={!canGoBack}>
            <ArrowBackIcon />
          </IconButton>
        </span>
      </Tooltip>
      <Button variant="contained" onClick={onNext} disabled={!canGoNext}>
        {t('quiz.game.next')}
      </Button>
    </Stack>
  )
}

function pendingAttempt(
  questionId: number,
  correct: boolean | null,
  stamp: { current: { key: string; at: string } | null },
): QuestionAttempt | null {
  if (correct === null) {
    stamp.current = null
    return null
  }

  const key = `${questionId}:${String(correct)}`
  if (stamp.current?.key !== key) {
    stamp.current = { key, at: new Date().toISOString() }
  }

  return { correct, at: stamp.current.at }
}

function Separator() {
  return (
    <Typography variant="body1" color="text.secondary" aria-hidden>
      |
    </Typography>
  )
}

function AttemptMark({ attempt, locale }: { attempt: QuestionAttempt; locale: string }) {
  const label = formatAttemptAt(attempt.at, locale)

  return (
    <Tooltip title={label} arrow>
      <Box
        component="span"
        role="img"
        aria-label={label}
        sx={{
          width: 14,
          height: 14,
          borderRadius: '2px',
          bgcolor: attempt.correct ? 'primary.main' : 'error.main',
          display: 'inline-block',
          flexShrink: 0,
        }}
      />
    </Tooltip>
  )
}

function formatAttemptAt(at: string, locale: string): string {
  if (DATE_ONLY.test(at)) {
    const [year, month, day] = at.split('-').map(Number)
    return new Date(year, month - 1, day).toLocaleDateString(locale, {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    })
  }

  return new Date(at).toLocaleString(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
