import { useState } from 'react'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import TextField from '@mui/material/TextField'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import Stack from '@mui/material/Stack'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import { clearActivity } from '@entities/activity'
import { clearRating } from '@entities/rating'
import { CrookedQuestionsSection } from '@features/flag-crooked-question'
import {
  MAX_QUESTION_SECONDS,
  MIN_QUESTION_SECONDS,
  useRoundLayout,
  useTimerSettings,
  type RoundLayout,
} from '@features/quiz-game'
import { useTranslation } from 'react-i18next'

export function SettingsPage() {
  const { t } = useTranslation()
  const [confirmOpen, setConfirmOpen] = useState(false)

  const reset = () => {
    clearActivity()
    clearRating()
    setConfirmOpen(false)
  }

  return (
    <Stack spacing={3}>
      <Typography variant="h4" component="h1">
        {t('settings.title')}
      </Typography>

      <TimerSettings />
      <RoundLayoutSettings />

      <Stack spacing={1}>
        <Typography variant="h6" component="h2">
          {t('settings.ratingTitle')}
        </Typography>
        <Typography color="text.secondary">{t('settings.points')}</Typography>
        <Typography color="text.secondary">{t('settings.streak')}</Typography>
        <Typography color="text.secondary">{t('settings.levels')}</Typography>
      </Stack>

      <CrookedQuestionsSection />

      <Stack spacing={1.5}>
        <Typography variant="h6" component="h2">
          {t('settings.resetTitle')}
        </Typography>
        <Typography color="text.secondary">{t('settings.resetDescription')}</Typography>
        <Button
          variant="outlined"
          color="error"
          onClick={() => setConfirmOpen(true)}
          sx={{ alignSelf: 'flex-start' }}
        >
          {t('settings.reset')}
        </Button>
      </Stack>

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle>{t('settings.resetConfirmTitle')}</DialogTitle>
        <DialogContent>
          <DialogContentText>{t('settings.resetConfirmBody')}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)}>{t('settings.cancel')}</Button>
          <Button color="error" onClick={reset}>
            {t('settings.resetConfirm')}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  )
}

function RoundLayoutSettings() {
  const { t } = useTranslation()
  const { layout, setLayout } = useRoundLayout()

  return (
    <Stack spacing={1}>
      <Typography variant="h6" component="h2">
        {t('settings.layoutTitle')}
      </Typography>
      <Typography color="text.secondary">{t('settings.layoutDescription')}</Typography>
      <ToggleButtonGroup
        exclusive
        value={layout}
        aria-label={t('settings.layout')}
        onChange={(_event, value: RoundLayout | null) => {
          if (value) {
            setLayout(value)
          }
        }}
        sx={{ alignSelf: 'flex-start' }}
      >
        <ToggleButton value="single">{t('settings.layoutSingle')}</ToggleButton>
        <ToggleButton value="split">{t('settings.layoutSplit')}</ToggleButton>
      </ToggleButtonGroup>
    </Stack>
  )
}

function TimerSettings() {
  const { t } = useTranslation()
  const settings = useTimerSettings()
  const [draft, setDraft] = useState(String(settings.questionSeconds))

  const commitSeconds = (raw: string) => {
    const parsed = Number(raw)
    if (!Number.isInteger(parsed)) {
      setDraft(String(settings.questionSeconds))
      return
    }

    settings.setQuestionSeconds(parsed)
    setDraft(String(Math.min(MAX_QUESTION_SECONDS, Math.max(MIN_QUESTION_SECONDS, parsed))))
  }

  return (
    <Stack spacing={1}>
      <Typography variant="h6" component="h2">
        {t('settings.timerTitle')}
      </Typography>
      <TextField
        label={t('settings.questionSeconds')}
        type="number"
        value={draft}
        onChange={(event) => {
          setDraft(event.target.value)
          const parsed = Number(event.target.value)
          if (
            Number.isInteger(parsed) &&
            parsed >= MIN_QUESTION_SECONDS &&
            parsed <= MAX_QUESTION_SECONDS
          ) {
            settings.setQuestionSeconds(parsed)
          }
        }}
        onBlur={() => commitSeconds(draft)}
        slotProps={{ htmlInput: { min: MIN_QUESTION_SECONDS, max: MAX_QUESTION_SECONDS, step: 1 } }}
        sx={{ maxWidth: 240 }}
      />
      <FormControlLabel
        control={
          <Checkbox
            checked={settings.pauseEnabled}
            onChange={(event) => settings.setPauseEnabled(event.target.checked)}
          />
        }
        label={t('settings.timerPause')}
      />
    </Stack>
  )
}
