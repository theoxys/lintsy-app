import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { OnboardingButtons } from '@/components/onboarding/OnboardingButtons'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useReviewProfilesStore } from '@/stores/reviewProfilesStore'
import { useSettingsStore } from '@/stores/settingsStore'

export const Route = createFileRoute('/onboarding/step-4')({
  component: Step4,
})

function Step4() {
  const { t } = useTranslation()
  const navigate = useNavigate({ from: '/onboarding/step-4' })
  const { setOnboardingCompleted } = useSettingsStore()
  const { createProfile, templates, loadTemplates } = useReviewProfilesStore()

  const [name, setName] = useState('')
  const [prompt, setPrompt] = useState('')
  const [errors, setErrors] = useState<{ name?: string; prompt?: string }>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    loadTemplates()
  }, [loadTemplates])

  const handleTemplateChange = (templateName: string) => {
    if (!templateName) return

    const template = templates?.find((t) => t.name === templateName)
    if (template) {
      setName(template.name)
      setPrompt(template.prompt)
      setErrors({})
    }
  }

  const validate = (): boolean => {
    const newErrors: { name?: string; prompt?: string } = {}

    if (!name.trim()) {
      newErrors.name = t('settings.profiles.validation.nameRequired')
    } else if (name.length < 3) {
      newErrors.name = t('settings.profiles.validation.nameMin')
    } else if (name.length > 50) {
      newErrors.name = t('settings.profiles.validation.nameMax')
    }

    if (!prompt.trim()) {
      newErrors.prompt = t('settings.profiles.validation.promptRequired')
    } else if (prompt.length < 20) {
      newErrors.prompt = t('settings.profiles.validation.promptMin')
    } else if (prompt.length > 2000) {
      newErrors.prompt = t('settings.profiles.validation.promptMax')
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleFinish = async () => {
    if (!validate()) return

    setIsSubmitting(true)
    try {
      // Criar o primeiro profile como padrão
      await createProfile({
        name,
        prompt,
        icon: 'code',
        tags: [],
        isDefault: true,
      })

      // Marcar onboarding como completo
      await setOnboardingCompleted(true)

      // Redirecionar para tela principal
      navigate({ to: '/' })
    } catch (error) {
      console.error('Error completing onboarding:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleBack = () => {
    navigate({ to: '/onboarding/step-3' })
  }

  const canSubmit = name.trim().length >= 3 && prompt.trim().length >= 20

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold">{t('onboarding.step4.title')}</h2>
        <p className="text-muted-foreground">{t('onboarding.step4.subtitle')}</p>
      </div>

      {/* Card de formulário */}
      <Card>
        <CardHeader>
          <CardTitle>{t('onboarding.step4.profileName')}</CardTitle>
          <CardDescription>{t('onboarding.step4.subtitle')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Template Selector */}
          {templates && templates.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="template">{t('onboarding.step4.useTemplate')}</Label>
              <Select id="template" value="" onValueChange={handleTemplateChange}>
                <option value="">{t('common.none')}</option>
                {templates.map((template) => (
                  <option key={template.name} value={template.name}>
                    {template.name}
                  </option>
                ))}
              </Select>
            </div>
          )}

          {/* Nome do Profile */}
          <div className="space-y-2">
            <Label htmlFor="profile-name">
              {t('onboarding.step4.profileName')} <span className="text-red-500">*</span>
            </Label>
            <Input
              id="profile-name"
              placeholder={t('onboarding.step4.profileNamePlaceholder')}
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                if (errors.name) {
                  setErrors({ ...errors, name: undefined })
                }
              }}
            />
            {errors.name && <p className="text-red-500 text-xs">{errors.name}</p>}
          </div>

          {/* Prompt */}
          <div className="space-y-2">
            <Label htmlFor="prompt">
              {t('onboarding.step4.prompt')} <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="prompt"
              placeholder={t('onboarding.step4.promptPlaceholder')}
              value={prompt}
              onChange={(e) => {
                setPrompt(e.target.value)
                if (errors.prompt) {
                  setErrors({ ...errors, prompt: undefined })
                }
              }}
              className="min-h-[150px] resize-y"
            />
            <p className="text-xs text-muted-foreground">{t('onboarding.step4.promptHelper')}</p>
            {errors.prompt && <p className="text-red-500 text-xs">{errors.prompt}</p>}
          </div>
        </CardContent>
      </Card>

      {/* Botões de navegação */}
      <OnboardingButtons
        onBack={handleBack}
        onNext={handleFinish}
        isNextDisabled={!canSubmit || isSubmitting}
        isLastStep={true}
      />
    </div>
  )
}
