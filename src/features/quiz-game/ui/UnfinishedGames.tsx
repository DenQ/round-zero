import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { listSavedGames, removeSavedGame, requestResume, useSavedGames } from '@entities/saved-game'
import { getQuizPath, getScopeKey } from '@shared/config/catalog'
import { scopeLabel } from '@shared/lib/packs'
import { SavedGameActions } from './SavedGameActions'

export function UnfinishedGames() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const saved = useSavedGames()
  const items = listSavedGames(saved)

  if (items.length === 0) {
    return null
  }

  return (
    <Stack spacing={1.5}>
      <Typography variant="h6" component="h2">
        {t('home.unfinished.title')}
      </Typography>
      <Stack spacing={1}>
        {items.map(({ scope, game }) => (
          <SavedGameActions
            key={getScopeKey(scope)}
            label={scopeLabel(scope, t)}
            step={game.step}
            total={game.questionIds.length}
            onContinue={() => {
              requestResume(scope)
              navigate(getQuizPath(scope.stack, scope.topic, scope.level))
            }}
            onDiscard={() => removeSavedGame(scope)}
          />
        ))}
      </Stack>
    </Stack>
  )
}
