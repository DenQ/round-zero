import CssBaseline from '@mui/material/CssBaseline'
import { ThemeProvider, createTheme, type Shadows } from '@mui/material/styles'
import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { ThemeModeContext } from './ThemeModeContext'
import {
  THEME_STORAGE_KEY,
  readStoredThemeMode,
  type ThemeMode,
} from './theme-mode'

type AppThemeProviderProps = {
  children: ReactNode
}

const lightTone = {
  paper: '#f4f2ec',
  ink: '#161513',
  muted: '#6f6a62',
  line: '#e3dfd6',
  correct: '#2a6b4a',
  wrong: '#a34132',
}

const darkTone = {
  paper: '#12110f',
  ink: '#f3f0e8',
  muted: '#a39e94',
  line: '#2a2824',
  correct: '#8fbfa4',
  wrong: '#e09a90',
}

const noShadows = Array.from({ length: 25 }, () => 'none') as Shadows

function toneFor(mode: ThemeMode) {
  return mode === 'dark' ? darkTone : lightTone
}

export function AppThemeProvider({ children }: AppThemeProviderProps) {
  const [mode, setMode] = useState<ThemeMode>(readStoredThemeMode)

  const toggleMode = useCallback(() => {
    setMode((current) => {
      const next = current === 'light' ? 'dark' : 'light'
      localStorage.setItem(THEME_STORAGE_KEY, next)
      return next
    })
  }, [])

  const theme = useMemo(() => {
    const tone = toneFor(mode)

    return createTheme({
      palette: {
        mode,
        primary: { main: tone.ink, contrastText: tone.paper },
        success: { main: tone.correct },
        error: { main: tone.wrong },
        background: { default: tone.paper, paper: tone.paper },
        text: { primary: tone.ink, secondary: tone.muted },
        divider: tone.line,
      },
      shape: { borderRadius: 8 },
      shadows: noShadows,
      typography: {
        fontFamily: '"IBM Plex Sans", "Segoe UI", sans-serif',
        button: { textTransform: 'none', fontWeight: 500 },
        h4: { fontWeight: 500, letterSpacing: '-0.02em' },
        h6: { fontWeight: 500 },
      },
      components: {
        MuiCssBaseline: {
          styleOverrides: {
            body: {
              fontVariantNumeric: 'tabular-nums',
              '--ink-line': tone.line,
              '--ink-correct': tone.correct,
              '--ink-wrong': tone.wrong,
            },
          },
        },
        MuiAppBar: {
          defaultProps: { elevation: 0, color: 'inherit' },
          styleOverrides: {
            root: {
              backgroundColor: tone.paper,
              backgroundImage: 'none',
              color: tone.ink,
              borderBottom: `1px solid ${tone.line}`,
              boxShadow: 'none',
            },
          },
        },
        MuiDrawer: {
          styleOverrides: {
            paper: {
              backgroundColor: tone.paper,
              backgroundImage: 'none',
            },
          },
        },
        MuiPaper: {
          styleOverrides: {
            root: { backgroundImage: 'none' },
          },
        },
        MuiDialog: {
          styleOverrides: {
            paper: { border: `1px solid ${tone.line}` },
          },
        },
        MuiPopover: {
          styleOverrides: {
            paper: { border: `1px solid ${tone.line}` },
          },
        },
        MuiButton: {
          styleOverrides: {
            root: { textTransform: 'none', boxShadow: 'none' },
            contained: { boxShadow: 'none', '&:hover': { boxShadow: 'none' } },
          },
        },
        MuiToggleButton: {
          styleOverrides: {
            root: { textTransform: 'none' },
          },
        },
      },
    })
  }, [mode])

  const value = useMemo(() => ({ mode, toggleMode }), [mode, toggleMode])

  return (
    <ThemeModeContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeModeContext.Provider>
  )
}
