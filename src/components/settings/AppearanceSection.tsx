import { useTranslation } from 'react-i18next'
import { ThemeToggle } from './ThemeToggle'
import { LanguageSelect } from './LanguageSelect'
import { Card } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'

export function AppearanceSection() {
  const { t } = useTranslation()
  
  return (
    <Card className="p-6">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold">{t('settings.appearance')}</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Personalize a aparência do aplicativo
          </p>
        </div>
        
        <Separator />
        
        <div className="space-y-4">
          {/* Theme */}
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>{t('settings.theme')}</Label>
              <p className="text-sm text-muted-foreground">
                Escolha entre tema claro ou escuro
              </p>
            </div>
            <ThemeToggle />
          </div>
          
          {/* Language */}
          <div className="space-y-2">
            <Label htmlFor="language">{t('settings.language')}</Label>
            <LanguageSelect />
          </div>
        </div>
      </div>
    </Card>
  )
}
