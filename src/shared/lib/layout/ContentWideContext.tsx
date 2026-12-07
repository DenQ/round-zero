import { createContext, useContext, useLayoutEffect, type ReactNode } from 'react'

const ContentWideContext = createContext<(wide: boolean) => void>(() => {})

type ContentWideProviderProps = {
  onChange: (wide: boolean) => void
  children: ReactNode
}

export function ContentWideProvider({ onChange, children }: ContentWideProviderProps) {
  return <ContentWideContext.Provider value={onChange}>{children}</ContentWideContext.Provider>
}

export function useContentWide(wide: boolean) {
  const setWide = useContext(ContentWideContext)

  useLayoutEffect(() => {
    setWide(wide)
    return () => setWide(false)
  }, [setWide, wide])
}
