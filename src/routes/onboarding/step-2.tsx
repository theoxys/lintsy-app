import { ArrowSquareOut, CheckCircle, XCircle } from '@phosphor-icons/react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { invoke } from '@tauri-apps/api/core'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { OnboardingButtons } from '@/components/onboarding/OnboardingButtons'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useSettingsStore } from '@/stores/settingsStore'
import type { GitHubUser } from '@/types/github'

export const Route = createFileRoute('/onboarding/step-2')({
  component: Step2,
})

function Step2() {
  const { t } = useTranslation()
  const navigate = useNavigate({ from: '/onboarding/step-2' })
  const { setGithubPat, setGithubProfile } = useSettingsStore()

  const [token, setToken] = useState('')
  const [isValidating, setIsValidating] = useState(false)
  const [isValid, setIsValid] = useState<boolean | null>(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [validatedUser, setValidatedUser] = useState<GitHubUser | null>(null)

  const handleValidate = async () => {
    if (!token.trim()) return

    setIsValidating(true)
    setErrorMessage('')

    try {
      // validate_github_token now returns user data
      const user = await invoke<GitHubUser>('validate_github_token', { token })
      setIsValid(true)
      setValidatedUser(user)

      // Save the token and user profile data
      await setGithubPat(token)
      await setGithubProfile(user.login, user.avatar_url, user.name)
    } catch (error) {
      setIsValid(false)
      setValidatedUser(null)
      setErrorMessage(String(error))
    } finally {
      setIsValidating(false)
    }
  }

  const handleNext = () => {
    navigate({ to: '/onboarding/step-3' })
  }

  const handleBack = () => {
    navigate({ to: '/onboarding/step-1' })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold">{t('onboarding.step2.title')}</h2>
        <p className="text-muted-foreground">{t('onboarding.step2.subtitle')}</p>
      </div>

      {/* Card de configuração */}
      <Card>
        <CardHeader>
          <CardTitle>{t('onboarding.step2.tokenLabel')}</CardTitle>
          <CardDescription>{t('onboarding.step2.subtitle')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Link para documentação */}
          <a
            href="https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
          >
            {t('onboarding.step2.howToGenerate')}
            <ArrowSquareOut size={16} />
          </a>

          {/* Input e botão de validação */}
          <div className="space-y-2">
            <Label htmlFor="github-token">{t('onboarding.step2.tokenLabel')}</Label>
            <div className="flex gap-2">
              <Input
                id="github-token"
                type="password"
                placeholder={t('onboarding.step2.tokenPlaceholder')}
                value={token}
                onChange={(e) => {
                  setToken(e.target.value)
                  setIsValid(null)
                  setErrorMessage('')
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && token.trim()) {
                    handleValidate()
                  }
                }}
              />
              <Button onClick={handleValidate} disabled={!token.trim() || isValidating}>
                {isValidating ? t('common.loading') : t('onboarding.step2.validate')}
              </Button>
            </div>

            {/* Mensagem de sucesso/erro */}
            {isValid === true && validatedUser && (
              <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                <CheckCircle size={20} weight="fill" />
                <span className="text-sm">
                  {t('onboarding.step2.success')} (@{validatedUser.login})
                </span>
              </div>
            )}
            {isValid === false && (
              <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
                <XCircle size={20} weight="fill" />
                <span className="text-sm">{errorMessage || t('onboarding.step2.error')}</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Botões de navegação */}
      <OnboardingButtons
        onBack={handleBack}
        onNext={handleNext}
        isNextDisabled={isValid !== true}
        isLastStep={false}
      />
    </div>
  )
}
