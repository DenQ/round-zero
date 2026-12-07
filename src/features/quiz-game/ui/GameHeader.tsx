import { useRef } from 'react'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import PauseIcon from '@mui/icons-material/Pause'
import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import UndoIcon from '@mui/icons-material/Undo'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { useTheme } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'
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
  canUndo: boolean
  dense?: boolean
  onTogglePause: () => void
  onUndo: () => void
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
  canUndo,
  dense = false,
  onTogglePause,
  onUndo,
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
  const compact = useCompactHeader()

  return (
    <Stack
      component="header"
      direction={dense ? 'column' : 'row'}
      spacing={dense ? 0.5 : compact ? 1 : 2}
      useFlexGap
      sx={{
        alignItems: dense ? 'stretch' : 'center',
        justifyContent: dense ? 'flex-start' : 'space-between',
        flexWrap: dense ? 'nowrap' : 'wrap',
        rowGap: compact ? 0.5 : 1,
      }}
    >
      <Stack
        direction="row"
        spacing={compact ? 1 : 2}
        useFlexGap
        aria-live="polite"
        sx={{ alignItems: 'center', flexWrap: 'wrap', minWidth: 0, color: 'text.secondary' }}
      >
        <Typography
          variant="body2"
          aria-label={t('quiz.game.progress', { current: step + 1, total })}
          sx={{ fontVariantNumeric: 'tabular-nums', color: 'text.primary' }}
        >
          {formatCount(step + 1)} / {formatCount(total)}
        </Typography>
        <Typography variant="body2" sx={{ fontVariantNumeric: 'tabular-nums' }}>
          {t('quiz.game.headerScore', {
            correct: correctCount,
            errors: t('quiz.game.errorCount', { count: incorrectCount }),
          })}
        </Typography>
        {log.length > 0 ? (
          <Stack
            direction="row"
            spacing={0.5}
            aria-label={t('quiz.game.log')}
            sx={{ alignItems: 'center' }}
          >
            {log.map((attempt, index) => (
              <AttemptMark key={`${attempt.at}-${index}`} attempt={attempt} locale={locale} />
            ))}
          </Stack>
        ) : null}
      </Stack>
      <RoundControls
        compact={compact || dense}
        alignEnd={!dense}
        remainingMs={remainingMs}
        timerPhase={timerPhase}
        timerMode={timerMode}
        pauseEnabled={pauseEnabled}
        canGoBack={canGoBack}
        canGoNext={canGoNext}
        canUndo={canUndo}
        onTogglePause={onTogglePause}
        onUndo={onUndo}
        onBack={onBack}
        onNext={onNext}
      />
    </Stack>
  )
}

function useCompactHeader(): boolean {
  const theme = useTheme()
  const isNarrow = useMediaQuery(theme.breakpoints.down('md'), { noSsr: true })
  const isPortrait = useMediaQuery('(orientation: portrait)', { noSsr: true })
  return isNarrow && isPortrait
}

function RoundControls({
  compact,
  alignEnd,
  remainingMs,
  timerPhase,
  timerMode,
  pauseEnabled,
  canGoBack,
  canGoNext,
  canUndo,
  onTogglePause,
  onUndo,
  onBack,
  onNext,
}: {
  compact: boolean
  alignEnd: boolean
  remainingMs: number
  timerPhase: QuestionTimerPhase
  timerMode: 'main' | 'penalty'
  pauseEnabled: boolean
  canGoBack: boolean
  canGoNext: boolean
  canUndo: boolean
  onTogglePause: () => void
  onUndo: () => void
  onBack: () => void
  onNext: () => void
}) {
  const { t } = useTranslation()
  const paused = timerPhase === 'paused'
  const penalty = timerMode === 'penalty'
  const timeLabel = t('quiz.game.timeLeft', { time: formatQuestionTime(remainingMs) })
  const nextLabel = t('quiz.game.next')

  return (
    <Stack
      direction="row"
      spacing={compact ? 0.25 : 1}
      sx={{ alignItems: 'center', ml: alignEnd ? 'auto' : 0 }}
    >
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
      {canUndo ? (
        <Tooltip title={t('quiz.game.undo')} arrow>
          <IconButton aria-label={t('quiz.game.undo')} onClick={onUndo}>
            <UndoIcon />
          </IconButton>
        </Tooltip>
      ) : null}
      <Tooltip title={t('quiz.game.back')} arrow>
        <span>
          <IconButton aria-label={t('quiz.game.back')} onClick={onBack} disabled={!canGoBack}>
            <ArrowBackIcon />
          </IconButton>
        </span>
      </Tooltip>
      {compact ? (
        <Tooltip title={nextLabel} arrow>
          <span>
            <IconButton aria-label={nextLabel} onClick={onNext} disabled={!canGoNext}>
              <ArrowForwardIcon />
            </IconButton>
          </span>
        </Tooltip>
      ) : (
        <Button variant="text" color="inherit" onClick={onNext} disabled={!canGoNext}>
          {nextLabel}
        </Button>
      )}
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

function formatCount(value: number): string {
  return String(value).padStart(2, '0')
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
          width: 8,
          height: 8,
          borderRadius: '1px',
          bgcolor: attempt.correct ? 'success.main' : 'error.main',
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
