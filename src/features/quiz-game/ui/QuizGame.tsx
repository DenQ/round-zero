import type { ActivityPackRef } from '@entities/activity'
import type { Question } from '@entities/question'
import { removeSavedGame, useSavedGames } from '@entities/saved-game'
import { getScopeKey, type QuizScope } from '@shared/config/catalog'
import { rehydrateSavedGame } from '../model/rehydrate'
import { useQuizGame } from '../model/useQuizGame'
import { PlayOffer } from './PlayOffer'
import { QuizRound } from './QuizRound'
import { RoundResult } from './RoundResult'

type QuizGameProps = {
  questions: Question[]
  scope: QuizScope
  packById: ReadonlyMap<number, ActivityPackRef>
}

export function QuizGame({ questions, scope, packById }: QuizGameProps) {
  const game = useQuizGame(questions, scope, packById)
  const saved = useSavedGames()
  const slot = saved.byPack[getScopeKey(scope)]
  const unfinished = slot && rehydrateSavedGame(slot, questions) ? slot : null

  if (game.phase === 'playing') {
    const questionPack = game.question ? packById.get(game.question.id) : undefined
    if (!game.question || !questionPack) {
      return null
    }

    return (
      <QuizRound
        scope={scope}
        pack={questionPack}
        question={game.question}
        step={game.step}
        frontierQuestionId={game.frontierQuestionId}
        timerActive={game.timerActive}
        frontierExpired={game.frontierExpired}
        total={game.total}
        selectedIndex={game.selectedIndex}
        revealed={game.revealed}
        reviewing={game.reviewing}
        correctCount={game.correctCount}
        incorrectCount={game.incorrectCount}
        canGoBack={game.canGoBack}
        canGoNext={game.canGoNext}
        canUndo={game.canUndo}
        onSelect={game.select}
        onUndo={game.undo}
        onBack={game.back}
        onNext={game.next}
        onExpire={game.expire}
      />
    )
  }

  if (game.phase === 'result') {
    return (
      <RoundResult
        scope={scope}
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
      resolvedRoundSize={game.resolvedRoundSize}
      onRoundSizeChange={game.setRoundSize}
      typeFilter={game.typeFilter}
      onToggleTypeFilter={game.toggleTypeFilter}
      onPlay={game.start}
      unfinished={unfinished ? { step: unfinished.step, total: unfinished.questionIds.length } : null}
      onResume={game.resume}
      onDiscard={() => removeSavedGame(scope)}
    />
  )
}
