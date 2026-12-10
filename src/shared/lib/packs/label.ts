import { findCatalogTopic } from '@shared/config/catalog'
import type { QuizScope } from '@shared/config/catalog'
import type { PackLevel, PackStack } from '@shared/config/packs'
import type { TFunction } from 'i18next'

type PackIdentity = {
  stack: PackStack
  topic: string
  level: PackLevel
}

export function packTopicLabel(pack: Pick<PackIdentity, 'stack' | 'topic'>, t: TFunction): string {
  const topic = findCatalogTopic(pack.stack, pack.topic)
  return topic ? t(topic.labelKey) : pack.topic
}

export function packLevelLabel(pack: Pick<PackIdentity, 'level'>, t: TFunction): string {
  return t(`catalog.levels.${pack.level}`)
}

export function packLabel(pack: PackIdentity, t: TFunction): string {
  return [t(`catalog.stacks.${pack.stack}`), packTopicLabel(pack, t), packLevelLabel(pack, t)].join(' · ')
}

export function scopeLabel(scope: QuizScope, t: TFunction): string {
  const parts = [t(`catalog.stacks.${scope.stack}`)]
  if (scope.topic) {
    parts.push(packTopicLabel({ stack: scope.stack, topic: scope.topic }, t))
  }
  if (scope.level) {
    parts.push(packLevelLabel({ level: scope.level }, t))
  }

  return parts.join(' · ')
}

export function scopeContextLabel(scope: QuizScope, t: TFunction): string {
  if (!scope.topic) {
    return t(`catalog.stacks.${scope.stack}`)
  }

  const topic = packTopicLabel({ stack: scope.stack, topic: scope.topic }, t)
  if (!scope.level) {
    return topic
  }

  return `${topic} · ${packLevelLabel({ level: scope.level }, t)}`
}
