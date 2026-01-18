import { useTranslation } from 'react-i18next'
import { useLanguage } from '@/hooks/useLanguage'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export function LanguageSelect() {
  const { language, setLanguage } = useLanguage()
  const { t } = useTranslation()
  
  return (
    <Select
      value={language}
      onValueChange={(value) => setLanguage(value as 'pt' | 'en')}
    >
      <SelectTrigger className="w-full">
        <SelectValue placeholder={t('settings.language')} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="pt">{t('language.pt')}</SelectItem>
        <SelectItem value="en">{t('language.en')}</SelectItem>
      </SelectContent>
    </Select>
  )
}
