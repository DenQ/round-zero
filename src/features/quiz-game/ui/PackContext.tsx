import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import type { ActivityPackRef } from '@entities/activity'
import { packLevelLabel, packTopicLabel } from '@shared/lib/packs'

type PackContextProps = {
  pack: ActivityPackRef
}

export function PackContext({ pack }: PackContextProps) {
  const { t } = useTranslation()

  return (
    <Typography variant="body2" color="text.secondary">
      {packTopicLabel(pack, t)} · {packLevelLabel(pack, t)}
    </Typography>
  )
}
