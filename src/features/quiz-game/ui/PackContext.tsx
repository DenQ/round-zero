import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import type { QuizScope } from '@shared/config/catalog'
import { scopeContextLabel } from '@shared/lib/packs'

type PackContextProps = {
  scope: QuizScope
}

export function PackContext({ scope }: PackContextProps) {
  const { t } = useTranslation()

  return (
    <Typography variant="body2" color="text.secondary">
      {scopeContextLabel(scope, t)}
    </Typography>
  )
}
