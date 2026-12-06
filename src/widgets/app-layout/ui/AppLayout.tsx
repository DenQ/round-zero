import Box from '@mui/material/Box'
import Toolbar from '@mui/material/Toolbar'
import { useTheme } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Outlet, useLocation } from 'react-router-dom'
import { clearResumeIntentIfLeft } from '@entities/saved-game'
import { PackNavVisibleProvider } from '@shared/lib/nav/PackNavVisibleContext'
import { AppHeader } from './AppHeader'
import { AppSidebar } from './AppSidebar'
import { MobileNavSheet } from './MobileNavSheet'

export function AppLayout() {
  const { t } = useTranslation()
  const location = useLocation()
  const theme = useTheme()

  useEffect(() => {
    clearResumeIntentIfLeft(location.pathname)
  }, [location.pathname])
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'), { noSsr: true })
  const [desktopOpen, setDesktopOpen] = useState(true)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [layoutIsDesktop, setLayoutIsDesktop] = useState(isDesktop)

  if (layoutIsDesktop !== isDesktop) {
    setLayoutIsDesktop(isDesktop)
    if (isDesktop) {
      setMobileOpen(false)
    }
  }

  const menuExpanded = isDesktop ? desktopOpen : mobileOpen
  const menuLabel = menuExpanded
    ? t(isDesktop ? 'nav.collapse' : 'nav.close')
    : t('nav.open')

  const toggleMenu = () => {
    if (isDesktop) {
      setDesktopOpen((open) => !open)
      return
    }

    setMobileOpen((open) => !open)
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100svh' }}>
      <AppHeader menuExpanded={menuExpanded} menuLabel={menuLabel} onToggleMenu={toggleMenu} />
      {isDesktop ? <AppSidebar open={desktopOpen} /> : null}
      <MobileNavSheet
        open={!isDesktop && mobileOpen}
        onOpen={() => setMobileOpen(true)}
        onClose={() => setMobileOpen(false)}
      />
      <Box component="main" sx={{ flexGrow: 1, minWidth: 0, px: { xs: 2, md: 4 }, pb: 6 }}>
        <Toolbar />
        <Box sx={{ maxWidth: 720, width: '100%', mx: 'auto', pt: { xs: 2, md: 4 } }}>
          <PackNavVisibleProvider visible={isDesktop && desktopOpen}>
            <Outlet />
          </PackNavVisibleProvider>
        </Box>
      </Box>
    </Box>
  )
}
