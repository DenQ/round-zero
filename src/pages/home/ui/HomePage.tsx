import Stack from '@mui/material/Stack'
import { UnfinishedGames } from '@features/quiz-game'
import { ActivityHeatmap } from '@widgets/activity-heatmap'

export function HomePage() {
  return (
    <Stack spacing={4}>
      <UnfinishedGames />
      <ActivityHeatmap />
    </Stack>
  )
}
