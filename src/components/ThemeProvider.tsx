import { useEffect, type ReactNode } from 'react'
import { useSettingsStore } from '@/stores/settingsStore'

interface ThemeProviderProps {
  children: ReactNode
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const settings = useSettingsStore((state) => state.settings)
  const theme = settings?.theme || 'dark'
  
  useEffect(() => {
    // Apply theme to document
    const root = document.documentElement
    
    if (theme === 'dark') {
      root.classList.add('dark')
      root.classList.remove('light')
    } else {
      root.classList.add('light')
      root.classList.remove('dark')
    }
  }, [theme])
  
  return <>{children}</>
}
