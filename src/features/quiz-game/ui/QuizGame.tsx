import { getPackKey, type ActivityPackRef } from '@entities/activity'
import type { Question } from '@entities/question'
import { removeSavedGame, useSavedGames } from '@entities/saved-game'
import { rehydrateSavedGame } from '../model/rehydrate'
import { useQuizGame } from '../model/useQuizGame'
import { PlayOffer } from './PlayOffer'
import { QuizRound } from './QuizRound'
import { RoundResult } from './RoundResult'

type QuizGameProps = {
  questions: Question[]
  pack: ActivityPackRef
}

export function QuizGame({ questions, pack }: QuizGameProps) {
  const game = useQuizGame(questions, pack)
  const saved = useSavedGames()
  const slot = saved.byPack[getPackKey(pack)]
  const unfinished = slot && rehydrateSavedGame(slot, questions) ? slot : null

  if (game.phase === 'playing' && game.question) {
    return (
      <QuizRound
        pack={pack}
        question={game.question}
        step={game.step}
        frontierQuestionId={game.frontierQuestionId}
        timerActive={game.timerActive}
        frontierExpired={game.frontierExpired}
        total={game.total}
        selectedIndex={game.selectedIndex}
        revealed={game.revealed}
        timedOut={game.timedOut}
        reviewing={game.reviewing}
        correctCount={game.correctCount}
        incorrectCount={game.incorrectCount}
        canGoBack={game.canGoBack}
        canGoNext={game.canGoNext}
        onSelect={game.select}
        onBack={game.back}
        onNext={game.next}
        onExpire={game.expire}
      />
    )
  }

  if (game.phase === 'result') {
    return (
      <RoundResult
        pack={pack}
        score={game.score}
        total={game.total}
        onReplay={game.start}
        canReplay={game.canReplay}
        onBackToPack={game.backToPack}
      />
    )
  }

  if (game.questionCount === 0) {
    return null
  }

  return (
    <PlayOffer
      questions={questions}
      typed={game.typed}
      pool={game.pool}
      poolMode={game.poolMode}
      onPoolModeChange={game.setPoolMode}
      roundSize={game.roundSize}
      resolvedRoundSize={game.resolvedRoundSize}
      onRoundSizeChange={game.setRoundSize}
      typeFilter={game.typeFilter}
      onToggleTypeFilter={game.toggleTypeFilter}
      onPlay={game.start}
      unfinished={unfinished ? { step: unfinished.step, total: unfinished.questionIds.length } : null}
      onResume={game.resume}
      onDiscard={() => removeSavedGame(pack)}
    />
  )
}
