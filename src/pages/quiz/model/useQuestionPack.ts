import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router-dom'
import type { ActivityPackRef } from '@entities/activity'
import { validateQuestionPack, type Question } from '@entities/question'
import {
  getScopeKey,
  listCatalogLeaves,
  parseQuizScope,
  parseScopeKey,
} from '@shared/config/catalog'
import type { QuizScope } from '@shared/config/catalog'
import { resolvePackLocale } from '@shared/config/packs'
import type { PackRef } from '@shared/config/packs'
import { loadPack } from '@shared/lib/packs'

export type QuestionPackState =
  | { status: 'invalid' }
  | { status: 'loading' }
  | { status: 'error' }
  | {
      status: 'ready'
      questions: Question[]
      scope: QuizScope
      packById: ReadonlyMap<number, ActivityPackRef>
    }

type LoadState =
  | { status: 'loading'; key: string }
  | { status: 'error'; key: string }
  | {
      status: 'ready'
      questions: Question[]
      scope: QuizScope
      packById: ReadonlyMap<number, ActivityPackRef>
      key: string
    }

export function useQuestionPack(): QuestionPackState {
  const { stack: stackParam, topic: topicParam, level: levelParam } = useParams()
  const { i18n } = useTranslation()
  const [state, setState] = useState<LoadState>({ status: 'loading', key: '' })

  const scope = parseQuizScope(stackParam, topicParam, levelParam)
  const locale = resolvePackLocale(i18n.resolvedLanguage)
  const scopeKey = scope ? getScopeKey(scope) : ''
  const requestKey = scope ? `${scopeKey}/${locale}` : ''

  useEffect(() => {
    const requested = parseScopeKey(scopeKey)
    if (!requested) {
      return
    }

    const leaves = listCatalogLeaves(requested.stack, requested.topic, requested.level)
    const controller = new AbortController()

    void Promise.all(
      leaves.map(async (leaf) => {
        const request: PackRef = { ...leaf, locale }
        const data = await loadPack(request, { signal: controller.signal })
        return validateQuestionPack(data, request)
      }),
    )
      .then((packs) => {
        if (controller.signal.aborted) {
          return
        }

        const questions: Question[] = []
        const packById = new Map<number, ActivityPackRef>()
        for (const pack of packs) {
          const leaf: ActivityPackRef = { stack: pack.stack, topic: pack.topic, level: pack.level }
          for (const question of pack.questions) {
            questions.push(question)
            packById.set(question.id, leaf)
          }
        }

        setState({
          status: 'ready',
          questions,
          scope: requested,
          packById,
          key: `${scopeKey}/${locale}`,
        })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted || isAbortError(error)) {
          return
        }

        setState({ status: 'error', key: `${scopeKey}/${locale}` })
      })

    return () => {
      controller.abort()
    }
  }, [scopeKey, locale])

  if (!scope) {
    return { status: 'invalid' }
  }

  if (state.key !== requestKey) {
    return { status: 'loading' }
  }

  if (state.status === 'ready') {
    return {
      status: 'ready',
      questions: state.questions,
      scope: state.scope,
      packById: state.packById,
    }
  }

  return { status: state.status }
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}
