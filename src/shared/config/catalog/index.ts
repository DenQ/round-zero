import type { PackLevel, PackStack } from '@shared/config/packs'
import { isPackTopic, PACK_LEVELS, parsePackLevel, parsePackStack } from '@shared/config/packs'

export type CatalogTopic = {
  slug: string
  labelKey: string
  levels: readonly PackLevel[]
}

export type CatalogStack = {
  slug: PackStack
  labelKey: string
  topics: readonly CatalogTopic[]
}

export const catalog = [
  {
    slug: 'js',
    labelKey: 'catalog.stacks.js',
    topics: [
      {
        slug: 'scope',
        labelKey: 'catalog.topics.scope',
        levels: PACK_LEVELS,
      },
      {
        slug: 'context',
        labelKey: 'catalog.topics.context',
        levels: PACK_LEVELS,
      },
      {
        slug: 'prototypes',
        labelKey: 'catalog.topics.prototypes',
        levels: PACK_LEVELS,
      },
      {
        slug: 'modules',
        labelKey: 'catalog.topics.modules',
        levels: PACK_LEVELS,
      },
      {
        slug: 'promises',
        labelKey: 'catalog.topics.promises',
        levels: PACK_LEVELS,
      },
      {
        slug: 'event-loop',
        labelKey: 'catalog.topics.eventLoop',
        levels: PACK_LEVELS,
      },
    ],
  },
  {
    slug: 'ts',
    labelKey: 'catalog.stacks.ts',
    topics: [
      {
        slug: 'base',
        labelKey: 'catalog.topics.base',
        levels: PACK_LEVELS,
      },
    ],
  },
  {
    slug: 'go',
    labelKey: 'catalog.stacks.go',
    topics: [
      {
        slug: 'slices',
        labelKey: 'catalog.topics.slices',
        levels: PACK_LEVELS,
      },
      {
        slug: 'goroutines',
        labelKey: 'catalog.topics.goroutines',
        levels: PACK_LEVELS,
      },
      {
        slug: 'channels',
        labelKey: 'catalog.topics.channels',
        levels: PACK_LEVELS,
      },
      {
        slug: 'contexts',
        labelKey: 'catalog.topics.contexts',
        levels: PACK_LEVELS,
      },
      {
        slug: 'pointers',
        labelKey: 'catalog.topics.pointers',
        levels: PACK_LEVELS,
      },
      {
        slug: 'maps',
        labelKey: 'catalog.topics.maps',
        levels: PACK_LEVELS,
      },
      {
        slug: 'interfaces',
        labelKey: 'catalog.topics.interfaces',
        levels: PACK_LEVELS,
      },
      {
        slug: 'defer',
        labelKey: 'catalog.topics.defer',
        levels: PACK_LEVELS,
      },
      {
        slug: 'generics',
        labelKey: 'catalog.topics.generics',
        levels: PACK_LEVELS,
      },
      {
        slug: 'errors',
        labelKey: 'catalog.topics.errors',
        levels: PACK_LEVELS,
      },
      {
        slug: 'structs',
        labelKey: 'catalog.topics.structs',
        levels: PACK_LEVELS,
      },
      {
        slug: 'sync',
        labelKey: 'catalog.topics.sync',
        levels: PACK_LEVELS,
      },
      {
        slug: 'strings',
        labelKey: 'catalog.topics.strings',
        levels: PACK_LEVELS,
      },
    ],
  },
  {
    slug: 'sql',
    labelKey: 'catalog.stacks.sql',
    topics: [
      {
        slug: 'sql',
        labelKey: 'catalog.topics.sql',
        levels: PACK_LEVELS,
      },
      {
        slug: 'indexes',
        labelKey: 'catalog.topics.indexes',
        levels: PACK_LEVELS,
      },
      {
        slug: 'transactions',
        labelKey: 'catalog.topics.transactions',
        levels: PACK_LEVELS,
      },
      {
        slug: 'windows',
        labelKey: 'catalog.topics.windows',
        levels: PACK_LEVELS,
      },
    ],
  },
  {
    slug: 'nest',
    labelKey: 'catalog.stacks.nest',
    topics: [
      {
        slug: 'base',
        labelKey: 'catalog.topics.base',
        levels: PACK_LEVELS,
      },
    ],
  },
  {
    slug: 'node',
    labelKey: 'catalog.stacks.node',
    topics: [
      {
        slug: 'base',
        labelKey: 'catalog.topics.base',
        levels: PACK_LEVELS,
      },
    ],
  },
  {
    slug: 'react',
    labelKey: 'catalog.stacks.react',
    topics: [
      {
        slug: 'base',
        labelKey: 'catalog.topics.base',
        levels: PACK_LEVELS,
      },
    ],
  },
  {
    slug: 'css',
    labelKey: 'catalog.stacks.css',
    topics: [
      {
        slug: 'cascade',
        labelKey: 'catalog.topics.cascade',
        levels: ['middle', 'senior'],
      },
      {
        slug: 'layout',
        labelKey: 'catalog.topics.layout',
        levels: ['middle', 'senior'],
      },
    ],
  },
  {
    slug: 'infra',
    labelKey: 'catalog.stacks.infra',
    topics: [
      {
        slug: 'redis',
        labelKey: 'catalog.topics.redis',
        levels: ['junior', 'middle'],
      },
      {
        slug: 'kafka',
        labelKey: 'catalog.topics.kafka',
        levels: ['junior', 'middle'],
      },
    ],
  },
] as const satisfies readonly CatalogStack[]

export type QuizScope = {
  stack: PackStack
  topic: string | null
  level: PackLevel | null
}

export type CatalogLeaf = {
  stack: PackStack
  topic: string
  level: PackLevel
}

export function getQuizPath(stack: PackStack, topic?: string | null, level?: PackLevel | null): string {
  const parts = ['/quiz', stack]
  if (topic) {
    parts.push(topic)
    if (level) {
      parts.push(level)
    }
  }

  return parts.join('/')
}

export function getScopeKey({ stack, topic, level }: QuizScope): string {
  if (topic && level) {
    return `${stack}/${topic}/${level}`
  }

  if (topic) {
    return `${stack}/${topic}`
  }

  return stack
}

export function findCatalogStack(stack: PackStack): CatalogStack | undefined {
  return catalog.find((item) => item.slug === stack)
}

export function findCatalogTopic(stack: PackStack, topicSlug: string): CatalogTopic | undefined {
  return findCatalogStack(stack)?.topics.find((topic) => topic.slug === topicSlug)
}

export function listCatalogLeaves(
  stack: PackStack,
  topicSlug?: string | null,
  level?: PackLevel | null,
): CatalogLeaf[] {
  const entry = findCatalogStack(stack)
  if (!entry) {
    return []
  }

  const topics = topicSlug ? entry.topics.filter((topic) => topic.slug === topicSlug) : entry.topics
  const leaves: CatalogLeaf[] = []

  for (const topic of topics) {
    const levels = level ? topic.levels.filter((item) => item === level) : topic.levels
    for (const item of levels) {
      leaves.push({ stack, topic: topic.slug, level: item })
    }
  }

  return leaves
}

export function parseQuizScope(
  stackParam: string | undefined,
  topicParam?: string,
  levelParam?: string,
): QuizScope | null {
  const stack = parsePackStack(stackParam)
  if (!stack || !findCatalogStack(stack)) {
    return null
  }

  if (!topicParam) {
    if (levelParam) {
      return null
    }

    return listCatalogLeaves(stack).length > 0 ? { stack, topic: null, level: null } : null
  }

  if (!isPackTopic(topicParam) || !findCatalogTopic(stack, topicParam)) {
    return null
  }

  if (!levelParam) {
    return listCatalogLeaves(stack, topicParam).length > 0
      ? { stack, topic: topicParam, level: null }
      : null
  }

  const level = parsePackLevel(levelParam)
  if (!level || listCatalogLeaves(stack, topicParam, level).length === 0) {
    return null
  }

  return { stack, topic: topicParam, level }
}

export function parseScopeKey(value: string): QuizScope | null {
  const [stack, topic, level, extra] = value.split('/')
  if (!stack || extra !== undefined) {
    return null
  }

  return parseQuizScope(stack, topic, level)
}
