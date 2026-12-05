import type { PackLevel } from '@shared/config/packs'
import { FIRST_LEVEL_SPAN } from './constants'
import type { RatingLevel } from './types'

const LEVEL_VALUE: Record<PackLevel, number> = {
  junior: 1,
  middle: 2,
  senior: 3,
}

export const RANK_IDS = [
  'rookie',
  'apprentice',
  'practitioner',
  'experienced',
  'veteran',
  'master',
  'grandmaster',
  'legend',
] as const

export type RankId = (typeof RANK_IDS)[number]

export const RANK_COUNT = RANK_IDS.length

export function levelValue(level: PackLevel): number {
  return LEVEL_VALUE[level]
}

export function rankId(level: number): RankId {
  const index = Math.min(Math.max(level, 0), RANK_COUNT - 1)
  return RANK_IDS[index]
}

export function levelFromScore(score: number): RatingLevel {
  let level = 0
  let floor = 0
  let span = FIRST_LEVEL_SPAN

  while (level < RANK_COUNT - 1 && score >= floor + span) {
    floor += span
    span *= 2
    level += 1
  }

  const maxed = level === RANK_COUNT - 1

  return {
    level,
    intoLevel: score - floor,
    needForNext: maxed ? 0 : span,
    maxed,
  }
}
