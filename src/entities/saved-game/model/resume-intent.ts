import { getQuizPath, getScopeKey, parseScopeKey } from '@shared/config/catalog'
import type { QuizScope } from '@shared/config/catalog'

let bootResumePack = readBootResumePack()
let requestedResumePack: string | null = null

export function requestResume(scope: QuizScope): void {
  requestedResumePack = getScopeKey(scope)
}

export function shouldResumeOnMount(scope: QuizScope): boolean {
  const key = getScopeKey(scope)
  return bootResumePack === key || requestedResumePack === key
}

export function clearResumeIntentIfLeft(pathname: string): void {
  bootResumePack = keepIfSamePath(bootResumePack, pathname)
  requestedResumePack = keepIfSamePath(requestedResumePack, pathname)
}

function keepIfSamePath(key: string | null, pathname: string): string | null {
  if (!key) {
    return null
  }

  const scope = parseScopeKey(key)
  if (!scope || getQuizPath(scope.stack, scope.topic, scope.level) !== pathname) {
    return null
  }

  return key
}

function readBootResumePack(): string | null {
  if (typeof window === 'undefined' || typeof performance === 'undefined') {
    return null
  }

  const [entry] = performance.getEntriesByType('navigation')
  if (!(entry instanceof PerformanceNavigationTiming) || entry.type !== 'reload') {
    return null
  }

  return packKeyFromPath(appPathname())
}

function appPathname(): string {
  const pathname = window.location.pathname
  const base = import.meta.env.BASE_URL.replace(/\/$/, '')
  if (!base || !pathname.startsWith(base)) {
    return pathname
  }

  const rest = pathname.slice(base.length)
  return rest.startsWith('/') ? rest : `/${rest}`
}

function packKeyFromPath(pathname: string): string | null {
  const match = pathname.match(/^\/quiz\/([^/]+)(?:\/([^/]+)(?:\/([^/]+))?)?\/?$/)
  if (!match) {
    return null
  }

  const scope = parseScopeKey([match[1], match[2], match[3]].filter(Boolean).join('/'))
  return scope ? getScopeKey(scope) : null
}
