import type { ReactNode } from 'react'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { CodeBlock } from '@shared/ui/CodeBlock'
import { getQuestionCorrectIndex } from '../../model/is-correct'
import type { Question } from '../../model/types'
import styles from './QuestionCard.module.css'

const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const
const SHORT_OPTION_LENGTH = 24

type QuestionCardProps = {
  question: Question
  index: number
  part?: 'all' | 'prompt' | 'body' | 'answers'
  contextLabel?: string
  selectedIndex?: number | null
  revealed?: boolean
  onSelect?: (optionIndex: number) => void
  headerEnd?: ReactNode
}

export function QuestionCard({
  question,
  index,
  part = 'all',
  contextLabel,
  selectedIndex = null,
  revealed = false,
  onSelect,
  headerEnd,
}: QuestionCardProps) {
  const { t } = useTranslation()
  const answers = (
    <>
      <QuestionActions
        question={question}
        selectedIndex={selectedIndex}
        revealed={revealed}
        onSelect={onSelect}
        tight={part === 'answers'}
      />
      {question.type === 'recall' && revealed ? (
        <div className={styles.answer}>
          <Typography variant="subtitle2" color="text.secondary">
            {t('quiz.game.answer')}
          </Typography>
          <Typography variant="body1" className={styles.answerText}>
            {question.answer}
          </Typography>
        </div>
      ) : null}
    </>
  )

  if (part === 'answers') {
    return answers
  }

  const body =
    question.type === 'code' ? (
      <CodeBlock code={question.text} language={question.language} />
    ) : (
      <Typography component="p" className={styles.prompt} sx={{ fontSize: '1.25rem', lineHeight: 1.45 }}>
        {question.text}
      </Typography>
    )

  if (part === 'body') {
    return body
  }

  return (
    <article>
      <Stack
        direction="row"
        spacing={1}
        sx={{ mb: part === 'prompt' ? 0 : 2, alignItems: 'center', justifyContent: 'space-between' }}
      >
        <Stack
          direction="row"
          spacing={1.5}
          useFlexGap
          sx={{ alignItems: 'baseline', flexWrap: 'wrap', minWidth: 0 }}
        >
          <Typography variant="body2" color="text.secondary">
            {t('quiz.question', { n: index + 1 })}
          </Typography>
          {contextLabel ? (
            <Typography variant="body2" color="text.secondary">
              {contextLabel}
            </Typography>
          ) : question.type === 'code' && question.language ? (
            <Typography variant="body2" color="text.secondary" sx={{ letterSpacing: '0.04em' }}>
              {question.language.toUpperCase()}
            </Typography>
          ) : null}
        </Stack>
        {headerEnd ? <Stack sx={{ flexShrink: 0 }}>{headerEnd}</Stack> : null}
      </Stack>

      {part === 'prompt' ? null : body}

      {part === 'all' ? answers : null}
    </article>
  )
}

function QuestionActions({
  question,
  selectedIndex,
  revealed,
  onSelect,
  tight = false,
}: {
  question: Question
  selectedIndex: number | null
  revealed: boolean
  onSelect?: (optionIndex: number) => void
  tight?: boolean
}) {
  const { t } = useTranslation()
  const correctIndex = getQuestionCorrectIndex(question)
  const options = questionOptions(question, t)
  const grid = usesOptionGrid(question.type, options)
  const className = [
    styles.options,
    grid ? styles.optionsGrid : '',
    tight ? styles.optionsTight : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <ul className={className}>
      {options.map((option, optionIndex) => {
        if (!onSelect) {
          return (
            <li key={`${question.id}-${optionIndex}`} className={styles.option}>
              {option.label ? <span className={styles.optionLabel}>{option.label}</span> : null}
              <span>{option.text}</span>
            </li>
          )
        }

        const status = optionStatus(optionIndex, correctIndex, selectedIndex, revealed)

        return (
          <li key={`${question.id}-${optionIndex}`} className={styles.optionItem}>
            <button
              type="button"
              className={optionClassName(status)}
              disabled={revealed}
              aria-pressed={selectedIndex === optionIndex}
              onClick={() => onSelect(optionIndex)}
            >
              {option.label ? <span className={styles.optionLabel}>{option.label}</span> : null}
              <span>{option.text}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

function questionOptions(
  question: Question,
  t: (key: string) => string,
): { label?: string; text: string }[] {
  if (question.type === 'boolean') {
    return [{ text: t('quiz.game.true') }, { text: t('quiz.game.false') }]
  }

  if (question.type === 'recall') {
    return [{ text: t('quiz.game.know') }, { text: t('quiz.game.dontKnow') }]
  }

  return question.options.map((text, optionIndex) => ({
    label: OPTION_LABELS[optionIndex],
    text,
  }))
}

function usesOptionGrid(
  type: Question['type'],
  options: { text: string }[],
): boolean {
  if (type === 'boolean' || type === 'recall') {
    return false
  }

  return options.every((option) => option.text.trim().length <= SHORT_OPTION_LENGTH && !option.text.includes('\n'))
}

function optionStatus(
  optionIndex: number,
  correctIndex: number,
  selectedIndex: number | null,
  revealed: boolean,
): 'default' | 'correct' | 'wrong' | 'dimmed' {
  if (!revealed) {
    return 'default'
  }

  if (optionIndex === correctIndex) {
    return 'correct'
  }

  if (selectedIndex !== null && optionIndex === selectedIndex) {
    return 'wrong'
  }

  return 'dimmed'
}

function optionClassName(status: 'default' | 'correct' | 'wrong' | 'dimmed'): string {
  if (status === 'correct') {
    return `${styles.optionButton} ${styles.optionCorrect}`
  }

  if (status === 'wrong') {
    return `${styles.optionButton} ${styles.optionWrong}`
  }

  if (status === 'dimmed') {
    return `${styles.optionButton} ${styles.optionDimmed}`
  }

  return styles.optionButton
}
