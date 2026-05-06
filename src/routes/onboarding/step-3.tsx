import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { OnboardingButtons } from '@/components/onboarding/OnboardingButtons'
import { LLMSection } from '@/components/settings/LLMSection'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useLlmKeysStore } from '@/stores/llmKeysStore'
import { useSettingsStore } from '@/stores/settingsStore'
import type { LLMProvider } from '@/types/settings'

export const Route = createFileRoute('/onboarding/step-3')({
  component: Step3,
})

function Step3() {
  const { t } = useTranslation()
  const navigate = useNavigate({ from: '/onboarding/step-3' })
  const { settings, setLLMProvider } = useSettingsStore()
  const { keys, loadKeys } = useLlmKeysStore()

  const [selectedProvider, setSelectedProvider] = useState<LLMProvider | null>(
    settings?.selected_llm_provider || null
  )

  useEffect(() => {
    loadKeys()
  }, [loadKeys])

  // Auto-seleciona o provider quando salvar a primeira key
  const hasAtLeastOneKey = keys.length > 0

  // Auto-selecionar se só tem 1 key e nenhum provider selecionado
  useEffect(() => {
    if (keys.length === 1 && !selectedProvider) {
      setSelectedProvider(keys[0].provider)
    }
  }, [keys, selectedProvider])

  const canProceed = hasAtLeastOneKey && selectedProvider !== null

  const handleNext = async () => {
    if (selectedProvider) {
      await setLLMProvider(selectedProvider)
    }
    navigate({ to: '/onboarding/step-4' })
  }

  const handleBack = () => {
    navigate({ to: '/onboarding/step-2' })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold">{t('onboarding.step3.title')}</h2>
        <p className="text-muted-foreground">{t('onboarding.step3.subtitle')}</p>
      </div>

      {/* LLM Keys Section */}
      <div className="space-y-6">
        <LLMSection />

        {/* Provider Padrão */}
        {hasAtLeastOneKey && (
          <Card>
            <CardHeader>
              <CardTitle>{t('onboarding.step3.defaultProvider')}</CardTitle>
              <CardDescription>{t('onboarding.step3.selectDefault')}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="default-provider">{t('settings.llm.defaultProvider')}</Label>
                <Select
                  value={selectedProvider || ''}
                  onValueChange={(value) => setSelectedProvider(value as LLMProvider)}
                >
                  <SelectTrigger id="default-provider" className="w-full">
                    <SelectValue placeholder={t('settings.llm.selectProvider')} />
                  </SelectTrigger>
                  <SelectContent>
                    {keys.map((key) => (
                      <SelectItem key={key.provider} value={key.provider}>
                        {t(`settings.llm.providers.${key.provider}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Mensagem de aviso */}
        {!hasAtLeastOneKey && (
          <Card className="border-orange-500">
            <CardContent className="pt-6">
              <p className="text-sm text-center text-muted-foreground">
                {t('onboarding.step3.atLeastOne')}
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Botões de navegação */}
      <OnboardingButtons
        onBack={handleBack}
        onNext={handleNext}
        isNextDisabled={!canProceed}
        isLastStep={false}
      />
    </div>
  )
}
