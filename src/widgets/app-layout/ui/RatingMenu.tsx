import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import LinearProgress from '@mui/material/LinearProgress'
import Popover from '@mui/material/Popover'
import Stack from '@mui/material/Stack'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { RANK_COUNT, RANK_IDS, buildGrowthSeries, levelFromScore, rankId, useRating } from '@entities/rating'
import type { GrowthRange } from '@entities/rating'
import { ScoreAreaChart } from './ScoreAreaChart'

const RANGES: GrowthRange[] = ['week', 'month', 'year']

const GAINED_KEY: Record<GrowthRange, string> = {
  week: 'header.ratingMenu.gainedWeek',
  month: 'header.ratingMenu.gainedMonth',
  year: 'header.ratingMenu.gainedYear',
}

export function RatingMenu() {
  const { t, i18n } = useTranslation()
  const rating = useRating()
  const locale = i18n.resolvedLanguage ?? i18n.language
  const rank = levelFromScore(rating.score)
  const scoreLabel = rating.score.toLocaleString(locale)
  const name = t(`header.ranks.${rankId(rank.level)}`)
  const place = t('header.ratingMenu.place', { current: rank.level + 1, total: RANK_COUNT })
  const progressLabel = rank.maxed
    ? t('header.ratingMenu.maxed')
    : t('header.ratingMenu.progress', {
        current: rank.intoLevel.toLocaleString(locale),
        need: rank.needForNext.toLocaleString(locale),
        next: t(`header.ranks.${RANK_IDS[rank.level + 1]}`),
      })
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null)
  const [range, setRange] = useState<GrowthRange>('week')
  const [now, setNow] = useState(() => new Date())
  const open = Boolean(anchor)
  const series = useMemo(
    () => buildGrowthSeries(rating.history, range, now),
    [rating.history, range, now],
  )
  const progress = rank.maxed ? 100 : Math.min(100, (rank.intoLevel / rank.needForNext) * 100)

  return (
    <>
      <Button
        color="inherit"
        size="small"
        aria-label={t('header.ratingLabel', { name, place, score: scoreLabel })}
        aria-haspopup="true"
        aria-expanded={open}
        onClick={(event) => {
          setNow(new Date())
          setAnchor(event.currentTarget)
        }}
        sx={{
          minWidth: 0,
          px: 1,
          fontWeight: 600,
          fontVariantNumeric: 'tabular-nums',
          textTransform: 'none',
          whiteSpace: 'nowrap',
          '&:hover': { bgcolor: 'rgba(255,255,255,0.12)' },
        }}
      >
        {t('header.rating', { name, score: scoreLabel })}
      </Button>
      <Popover
        open={open}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        disableScrollLock
        slotProps={{
          paper: {
            sx: {
              width: 320,
              maxWidth: 'calc(100vw - 16px)',
              p: 2,
              mt: 0.5,
            },
          },
        }}
      >
        <Stack spacing={1.5}>
          <Stack spacing={0.75}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              {name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {place}
            </Typography>
            <LinearProgress
              variant="determinate"
              value={progress}
              aria-label={progressLabel}
              sx={{ borderRadius: 1 }}
            />
            <Typography variant="body2" color="text.secondary">
              {progressLabel}
            </Typography>
          </Stack>
          <ToggleButtonGroup
            exclusive
            fullWidth
            size="small"
            color="primary"
            value={range}
            aria-label={t('header.ratingMenu.range')}
            onChange={(_event, value: GrowthRange | null) => {
              if (value) {
                setRange(value)
              }
            }}
          >
            {RANGES.map((item) => (
              <ToggleButton key={item} value={item} sx={{ textTransform: 'none' }}>
                {t(`header.ratingMenu.${item}`)}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
          <Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
              {t(GAINED_KEY[range], { value: formatGain(series.gained, locale) })}
            </Typography>
            <ScoreAreaChart points={series.points} range={range} locale={locale} />
          </Box>
        </Stack>
      </Popover>
    </>
  )
}

function formatGain(value: number, locale: string): string {
  const label = Math.abs(value).toLocaleString(locale)
  if (value > 0) {
    return `+${label}`
  }

  if (value < 0) {
    return `-${label}`
  }

  return label
}
