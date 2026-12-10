import { getScopeKey, parseScopeKey } from '@shared/config/catalog'
import type { QuizScope } from '@shared/config/catalog'
import type { SavedGame, SavedGamesState } from './types'

export type SavedGameEntry = {
  scope: QuizScope
  game: SavedGame
}

export function listSavedGames(state: SavedGamesState): SavedGameEntry[] {
  return Object.entries(state.byPack)
    .flatMap(([key, game]) => {
      const scope = parseScopeKey(key)
      if (!scope || !game) {
        return []
      }

      return [{ scope, game }]
    })
    .sort(
      (left, right) =>
        right.game.updatedAt - left.game.updatedAt ||
        getScopeKey(left.scope).localeCompare(getScopeKey(right.scope)),
    )
}
