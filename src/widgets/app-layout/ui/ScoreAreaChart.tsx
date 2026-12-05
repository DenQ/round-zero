import Box from '@mui/material/Box'
import Tooltip from '@mui/material/Tooltip'
import { alpha, useTheme } from '@mui/material/styles'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type { GrowthPoint, GrowthRange } from '@entities/rating'
import type { ISODate } from '@entities/activity'

const WIDTH = 280
const HEIGHT = 120
const PAD_X = 10
const PAD_Y = 12

type ScoreAreaChartProps = {
  points: GrowthPoint[]
  range: GrowthRange
  locale: string
}

type ChartPoint = GrowthPoint & {
  x: number
  y: number
}

export function ScoreAreaChart({ points, range, locale }: ScoreAreaChartProps) {
  const { t } = useTranslation()
  const theme = useTheme()
  const stroke = theme.palette.primary.main
  const fill = alpha(stroke, 0.18)
  const plotted = useMemo(() => plotPoints(points), [points])
  const step = plotted.length > 1 ? (WIDTH - PAD_X * 2) / (plotted.length - 1) : WIDTH
  const hitRadius = Math.min(10, Math.max(4.5, step / 2))
  const dotRadius = plotted.length > 14 ? 2.25 : 3.25

  return (
    <Box sx={{ width: '100%', height: 132, lineHeight: 0 }}>
      <Box
        component="svg"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        width="100%"
        height="100%"
        role="img"
        aria-hidden
        sx={{ display: 'block', overflow: 'visible' }}
      >
        <path d={areaPath(plotted)} fill={fill} />
        <path
          d={linePath(plotted)}
          fill="none"
          stroke={stroke}
          strokeWidth={2}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {plotted.map((point) => {
          const label = t('header.ratingMenu.point', {
            date: formatPointDate(point.date, range, locale),
            score: point.score.toLocaleString(locale),
          })

          return (
            <Tooltip key={point.date} title={label} placement="top" enterDelay={0} disableInteractive>
              <g style={{ cursor: 'pointer' }}>
                <circle cx={point.x} cy={point.y} r={hitRadius} fill="transparent" />
                <circle cx={point.x} cy={point.y} r={dotRadius} fill={stroke} pointerEvents="none" />
              </g>
            </Tooltip>
          )
        })}
      </Box>
    </Box>
  )
}

function plotPoints(points: GrowthPoint[]): ChartPoint[] {
  const scores = points.map((point) => point.score)
  const min = Math.min(...scores)
  const max = Math.max(...scores)
  const span = max - min
  const innerWidth = WIDTH - PAD_X * 2
  const innerHeight = HEIGHT - PAD_Y * 2

  return points.map((point, index) => {
    const x = points.length === 1 ? WIDTH / 2 : PAD_X + (index / (points.length - 1)) * innerWidth
    const y = span === 0 ? HEIGHT / 2 : PAD_Y + (1 - (point.score - min) / span) * innerHeight
    return { ...point, x, y }
  })
}

function linePath(points: ChartPoint[]): string {
  return points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ')
}

function areaPath(points: ChartPoint[]): string {
  const first = points[0]
  const last = points[points.length - 1]
  if (!first || !last) {
    return ''
  }

  const line = points.map((point) => `L ${point.x} ${point.y}`).join(' ')
  return `M ${first.x} ${HEIGHT} ${line} L ${last.x} ${HEIGHT} Z`
}

function formatPointDate(date: ISODate, range: GrowthRange, locale: string): string {
  const [year, month, day] = date.split('-').map(Number)
  const parsed = new Date(year, month - 1, day)
  if (range === 'year') {
    return parsed.toLocaleDateString(locale, { month: 'short', year: 'numeric' })
  }

  return parsed.toLocaleDateString(locale, { day: 'numeric', month: 'short' })
}
