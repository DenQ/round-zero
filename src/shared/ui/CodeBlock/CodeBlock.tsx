import { useEffect, useState } from 'react'
import CheckIcon from '@mui/icons-material/Check'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import { useTheme } from '@mui/material/styles'
import { useTranslation } from 'react-i18next'
import { PrismLight as SyntaxHighlighter } from 'react-syntax-highlighter'
import css from 'react-syntax-highlighter/dist/esm/languages/prism/css'
import go from 'react-syntax-highlighter/dist/esm/languages/prism/go'
import html from 'react-syntax-highlighter/dist/esm/languages/prism/markup'
import javascript from 'react-syntax-highlighter/dist/esm/languages/prism/javascript'
import jsx from 'react-syntax-highlighter/dist/esm/languages/prism/jsx'
import sql from 'react-syntax-highlighter/dist/esm/languages/prism/sql'
import tsx from 'react-syntax-highlighter/dist/esm/languages/prism/tsx'
import typescript from 'react-syntax-highlighter/dist/esm/languages/prism/typescript'
import oneDark from 'react-syntax-highlighter/dist/esm/styles/prism/one-dark'
import oneLight from 'react-syntax-highlighter/dist/esm/styles/prism/one-light'

SyntaxHighlighter.registerLanguage('css', css)
SyntaxHighlighter.registerLanguage('html', html)
SyntaxHighlighter.registerLanguage('javascript', javascript)
SyntaxHighlighter.registerLanguage('typescript', typescript)
SyntaxHighlighter.registerLanguage('jsx', jsx)
SyntaxHighlighter.registerLanguage('tsx', tsx)
SyntaxHighlighter.registerLanguage('go', go)
SyntaxHighlighter.registerLanguage('sql', sql)

type PrismLike = { languages: Record<string, unknown> }

function redis(Prism: PrismLike) {
  Prism.languages.redis = {
    comment: {
      pattern: /(^|\n)\s*#.*/,
      lookbehind: true,
      greedy: true,
    },
    string: {
      pattern: /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/,
      greedy: true,
    },
    number: /-?\b\d+(?:\.\d+)?\b/,
    command: {
      pattern: /(^|\n)\s*[A-Z][A-Z0-9]*/,
      lookbehind: true,
    },
  }
}

redis.displayName = 'redis'
SyntaxHighlighter.registerLanguage('redis', redis)

function kafka(Prism: PrismLike) {
  Prism.languages.kafka = {
    comment: {
      pattern: /(^|\n)\s*#.*/,
      lookbehind: true,
      greedy: true,
    },
    number: /-?\b\d+(?:\.\d+)?\b/,
    keyword: /\b(?:all|none|latest|earliest|sticky|compact|on|off|yes|no|null)\b/,
    property: /^[a-z0-9.-]+(?=:)/m,
  }
}

kafka.displayName = 'kafka'
SyntaxHighlighter.registerLanguage('kafka', kafka)

const LANGUAGE_BY_ALIAS: Record<string, string> = {
  js: 'javascript',
  javascript: 'javascript',
  ts: 'typescript',
  typescript: 'typescript',
  jsx: 'jsx',
  tsx: 'tsx',
  go: 'go',
  golang: 'go',
  sql: 'sql',
  css: 'css',
  html: 'html',
  redis: 'redis',
  kafka: 'kafka',
}

const COPIED_MS = 2000

type CopyStatus = 'idle' | 'copied' | 'failed'

type CodeBlockProps = {
  code: string
  language?: string
}

export function CodeBlock({ code, language }: CodeBlockProps) {
  const theme = useTheme()
  const { t } = useTranslation()
  const [status, setStatus] = useState<CopyStatus>('idle')
  const label =
    status === 'copied' ? t('code.copied') : status === 'failed' ? t('code.copyFailed') : t('code.copy')

  useEffect(() => {
    setStatus('idle')
  }, [code])

  useEffect(() => {
    if (status === 'idle') {
      return
    }

    const timeoutId = window.setTimeout(() => setStatus('idle'), COPIED_MS)
    return () => window.clearTimeout(timeoutId)
  }, [status])

  const copy = async () => {
    const copied = await writeClipboard(code)
    setStatus(copied ? 'copied' : 'failed')
  }

  return (
    <Box sx={{ position: 'relative' }}>
      <SyntaxHighlighter
        language={resolveLanguage(language)}
        style={theme.palette.mode === 'dark' ? oneDark : oneLight}
        customStyle={{
          margin: 0,
          borderRadius: 8,
          fontSize: '0.875rem',
          padding: '12px 48px 12px 16px',
        }}
        codeTagProps={{
          style: {
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
          },
        }}
        wrapLongLines
      >
        {code}
      </SyntaxHighlighter>
      <Tooltip title={label} arrow>
        <IconButton
          size="small"
          aria-label={label}
          aria-live="polite"
          onClick={() => void copy()}
          sx={{
            position: 'absolute',
            top: 8,
            right: 8,
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
            color: status === 'copied' ? 'success.main' : status === 'failed' ? 'error.main' : 'text.secondary',
            '&:hover': { bgcolor: 'background.paper', borderColor: 'text.secondary' },
          }}
        >
          {status === 'copied' ? <CheckIcon fontSize="small" /> : <ContentCopyIcon fontSize="small" />}
        </IconButton>
      </Tooltip>
    </Box>
  )
}

async function writeClipboard(code: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(code)
    return true
  } catch {
    return false
  }
}

function resolveLanguage(language?: string): string {
  if (!language) {
    return 'javascript'
  }

  return LANGUAGE_BY_ALIAS[language.toLowerCase()] ?? language.toLowerCase()
}
