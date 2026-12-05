import { addLocalDays, startOfLocalDay, toLocalDateKey } from '@entities/activity'
import type { ISODate } from '@entities/activity'
import type { RatingSnapshot } from './types'

export type GrowthRange = 'week' | 'month' | 'year'

export type GrowthPoint = {
  date: ISODate
  score: number
}

export type GrowthSeries = {
  points: GrowthPoint[]
  gained: number
}

export function buildGrowthSeries(
  history: RatingSnapshot[],
  range: GrowthRange,
  now = new Date(),
): GrowthSeries {
  const dates = bucketDates(range, now)
  const ordered = [...history].sort((left, right) => compareSnapshots(left, right))
  const scores = scoresAt(ordered, [baselineDate(range, now), ...dates])
  const baseline = scores[0] ?? 0
  const points = dates.map((date, index) => ({
    date,
    score: scores[index + 1] ?? baseline,
  }))
  const last = points[points.length - 1]?.score ?? baseline

  return {
    points,
    gained: last - baseline,
  }
}

function bucketDates(range: GrowthRange, now: Date): ISODate[] {
  if (range === 'year') {
    return Array.from({ length: 12 }, (_, index) => monthEnd(now, 11 - index))
  }

  const count = range === 'week' ? 7 : 30
  const start = addLocalDays(startOfLocalDay(now), -(count - 1))
  return Array.from({ length: count }, (_, index) => toLocalDateKey(addLocalDays(start, index)))
}

function baselineDate(range: GrowthRange, now: Date): ISODate {
  if (range === 'year') {
    const start = new Date(now.getFullYear(), now.getMonth() - 11, 1)
    return toLocalDateKey(addLocalDays(start, -1))
  }

  const count = range === 'week' ? 7 : 30
  const start = addLocalDays(startOfLocalDay(now), -(count - 1))
  return toLocalDateKey(addLocalDays(start, -1))
}

function monthEnd(now: Date, monthsAgo: number): ISODate {
  if (monthsAgo === 0) {
    return toLocalDateKey(now)
  }

  const cursor = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 1)
  return toLocalDateKey(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0))
}

function scoresAt(history: RatingSnapshot[], dates: ISODate[]): number[] {
  const scores: number[] = []
  let index = 0
  let score = 0

  for (const date of dates) {
    while (index < history.length && history[index].date <= date) {
      score = history[index].score
      index += 1
    }

    scores.push(score)
  }

  return scores
}

function compareSnapshots(left: RatingSnapshot, right: RatingSnapshot): number {
  if (left.date < right.date) {
    return -1
  }

  if (left.date > right.date) {
    return 1
  }

  return left.at - right.at
}
