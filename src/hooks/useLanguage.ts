import { useTranslation } from 'react-i18next'
import { useEffect } from 'react'
import { useSettingsStore } from '@/stores/settingsStore'

export function useLanguage() {
  const { i18n } = useTranslation()
  const settings = useSettingsStore((state) => state.settings)
  const setLanguage = useSettingsStore((state) => state.setLanguage)
  const language = settings?.language ?? 'en'
  
  // Sync i18n with settings
  useEffect(() => {
    if (language !== i18n.language) {
      i18n.changeLanguage(language)
    }
  }, [language, i18n])
  
  const changeLanguage = async (newLang: 'pt' | 'en') => {
    await setLanguage(newLang)
    await i18n.changeLanguage(newLang)
  }
  
  return { language, setLanguage: changeLanguage }
}
