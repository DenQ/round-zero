import type { PackLevel, PackStack } from '@shared/config/packs'
import { PACK_LEVELS } from '@shared/config/packs'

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

export function getQuizPath(stack: PackStack, topic: string, level: PackLevel): string {
  return `/quiz/${stack}/${topic}/${level}`
}

export function findCatalogTopic(stack: PackStack, topicSlug: string): CatalogTopic | undefined {
  return catalog.find((item) => item.slug === stack)?.topics.find((topic) => topic.slug === topicSlug)
}
