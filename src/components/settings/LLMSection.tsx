import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { APIKeyInput } from './APIKeyInput'
import { useLlmKeysStore } from '@/stores/llmKeysStore'
import { useSettingsStore } from '@/stores/settingsStore'
import type { LLMProvider } from '@/types/settings'

const PROVIDERS: { value: LLMProvider; translationKey: string }[] = [
  { value: 'claude', translationKey: 'settings.llm.providers.claude' },
  { value: 'openai', translationKey: 'settings.llm.providers.openai' },
  { value: 'gemini', translationKey: 'settings.llm.providers.gemini' },
  { value: 'deepseek', translationKey: 'settings.llm.providers.deepseek' },
]

export function LLMSection() {
  const { t } = useTranslation()
  const { keys, isLoading, loadKeys, saveKey, deleteKey } = useLlmKeysStore()
  const { settings, setLLMProvider } = useSettingsStore()
  
  // Local state for API key inputs
  const [apiKeyValues, setApiKeyValues] = useState<Record<LLMProvider, string>>({
    claude: '',
    openai: '',
    gemini: '',
    deepseek: '',
  })

  // Load keys on mount
  useEffect(() => {
    loadKeys()
  }, [loadKeys])

  // Update local values when keys are loaded
  useEffect(() => {
    const newValues: Record<LLMProvider, string> = {
      claude: '',
      openai: '',
      gemini: '',
      deepseek: '',
    }
    
    keys.forEach((key) => {
      newValues[key.provider as LLMProvider] = key.apiKeyMasked
    })
    
    setApiKeyValues(newValues)
  }, [keys])

  const isProviderConfigured = (provider: LLMProvider): boolean => {
    return keys.some((k) => k.provider === provider && k.isConfigured)
  }

  const handleSaveKey = async (provider: LLMProvider) => {
    const value = apiKeyValues[provider]
    if (!value.trim()) return
    await saveKey(provider, value)
  }

  const handleDeleteKey = async (provider: LLMProvider) => {
    await deleteKey(provider)
  }

  const handleProviderChange = (value: string) => {
    setLLMProvider(value as LLMProvider)
  }

  const configuredProviders = keys.filter((k) => k.isConfigured).map((k) => k.provider)

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('settings.llm.title')}</CardTitle>
        <CardDescription>{t('settings.llm.description')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* API Keys */}
        <div className="space-y-4">
          {PROVIDERS.map(({ value, translationKey }) => (
            <APIKeyInput
              key={value}
              provider={value}
              label={t(translationKey)}
              value={apiKeyValues[value]}
              onChange={(newValue) =>
                setApiKeyValues((prev) => ({ ...prev, [value]: newValue }))
              }
              onSave={() => handleSaveKey(value)}
              onDelete={() => handleDeleteKey(value)}
              isConfigured={isProviderConfigured(value)}
              isLoading={isLoading}
            />
          ))}
        </div>

        {/* Default Provider Selector */}
        {configuredProviders.length > 0 && (
          <div className="space-y-2 pt-4 border-t">
            <label className="text-sm font-medium">{t('settings.llm.defaultProvider')}</label>
            <Select
              value={settings?.selected_llm_provider || undefined}
              onValueChange={handleProviderChange}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder={t('settings.llm.selectProvider')} />
              </SelectTrigger>
              <SelectContent>
                {configuredProviders.map((provider) => {
                  const providerInfo = PROVIDERS.find((p) => p.value === provider)
                  return (
                    <SelectItem key={provider} value={provider}>
                      {providerInfo ? t(providerInfo.translationKey) : provider}
                    </SelectItem>
                  )
                })}
              </SelectContent>
            </Select>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
