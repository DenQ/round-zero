import { createContext, useContext, type ReactNode } from 'react'

const PackNavVisibleContext = createContext(true)

type PackNavVisibleProviderProps = {
  visible: boolean
  children: ReactNode
}

export function PackNavVisibleProvider({ visible, children }: PackNavVisibleProviderProps) {
  return <PackNavVisibleContext.Provider value={visible}>{children}</PackNavVisibleContext.Provider>
}

export function usePackNavVisible(): boolean {
  return useContext(PackNavVisibleContext)
}
