import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { OnboardingButtons } from '@/components/onboarding/OnboardingButtons'
import { LanguageSelect } from '@/components/settings/LanguageSelect'
import { ThemeToggle } from '@/components/settings/ThemeToggle'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export const Route = createFileRoute('/onboarding/step-1')({
  component: Step1,
})

function Step1() {
  const { t } = useTranslation()
  const navigate = useNavigate({ from: '/onboarding/step-1' })

  const handleNext = () => {
    navigate({ to: '/onboarding/step-2' })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold">{t('onboarding.step1.title')}</h2>
        <p className="text-muted-foreground">{t('onboarding.step1.subtitle')}</p>
      </div>

      {/* Cards de configuração */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Card Idioma */}
        <Card>
          <CardHeader>
            <CardTitle>{t('onboarding.step1.language')}</CardTitle>
            <CardDescription>{t('settings.language')}</CardDescription>
          </CardHeader>
          <CardContent>
            <LanguageSelect />
          </CardContent>
        </Card>

        {/* Card Tema */}
        <Card>
          <CardHeader>
            <CardTitle>{t('onboarding.step1.theme')}</CardTitle>
            <CardDescription>{t('settings.theme')}</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-center py-4">
            <ThemeToggle />
          </CardContent>
        </Card>
      </div>

      {/* Botões de navegação */}
      <OnboardingButtons onNext={handleNext} isNextDisabled={false} isLastStep={false} />
    </div>
  )
}
