import PlayArrowIcon from '@mui/icons-material/PlayArrow'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import type { ActivityPackRef } from '@entities/activity'
import { PackContext } from './PackContext'

type RoundResultProps = {
  pack: ActivityPackRef
  score: number
  total: number
  onReplay: () => void
  canReplay: boolean
  onBackToPack: () => void
}

export function RoundResult({ pack, score, total, onReplay, canReplay, onBackToPack }: RoundResultProps) {
  const { t } = useTranslation()

  return (
    <Stack spacing={4} sx={{ alignItems: 'center', py: 6 }}>
      <Stack spacing={1} sx={{ alignItems: 'center' }}>
        <Typography
          component="p"
          sx={{
            fontSize: 'clamp(4.5rem, 14vw, 6rem)',
            fontWeight: 500,
            lineHeight: 1,
            letterSpacing: '-0.04em',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {score}
        </Typography>
        <Typography color="text.secondary">{t('quiz.game.resultScore', { score, total })}</Typography>
        <PackContext pack={pack} />
      </Stack>

      <Stack direction="row" spacing={2} useFlexGap sx={{ flexWrap: 'wrap', justifyContent: 'center' }}>
        <Button
          variant="contained"
          size="large"
          startIcon={<PlayArrowIcon />}
          onClick={onReplay}
          disabled={!canReplay}
        >
          {t('quiz.game.playAgain')}
        </Button>
        <Button variant="outlined" size="large" onClick={onBackToPack}>
          {t('quiz.game.backToPack')}
        </Button>
      </Stack>
    </Stack>
  )
}
