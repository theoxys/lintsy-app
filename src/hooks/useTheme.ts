import { useSettingsStore } from '@/stores/settingsStore'

export function useTheme() {
  const settings = useSettingsStore((state) => state.settings)
  const setTheme = useSettingsStore((state) => state.setTheme)
  const theme = settings?.theme ?? 'dark'
  
  const toggleTheme = async () => {
    await setTheme(theme === 'dark' ? 'light' : 'dark')
  }
  
  return { theme, setTheme, toggleTheme }
}
