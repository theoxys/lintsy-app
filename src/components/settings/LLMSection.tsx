import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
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
import { APIKeyInput } from './APIKeyInput'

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

  console.log('keys', keys)

  // Local state for API key inputs
  const [apiKeyInputs, setApiKeyInputs] = useState<Record<LLMProvider, string>>({
    claude: '',
    openai: '',
    gemini: '',
    deepseek: '',
  })

  // Load keys on mount
  useEffect(() => {
    loadKeys()
  }, [loadKeys])

  // Populate inputs with masked keys when loaded
  useEffect(() => {
    if (keys.length > 0) {
      setApiKeyInputs((prev) => {
        const newInputs = { ...prev }
        for (const key of keys) {
          if (key.isConfigured && key.apiKeyMasked) {
            newInputs[key.provider] = key.apiKeyMasked
          }
        }
        console.log('newInputs', newInputs)
        return newInputs
      })
    }
  }, [keys])

  const isProviderConfigured = (provider: LLMProvider): boolean => {
    return keys.some((k) => k.provider === provider && k.isConfigured)
  }

  const handleChange = (provider: LLMProvider, value: string) => {
    setApiKeyInputs((prev) => ({ ...prev, [provider]: value }))
  }

  const handleSaveKey = async (provider: LLMProvider) => {
    const value = apiKeyInputs[provider]
    if (!value || !value.trim()) return

    try {
      await saveKey(provider, value)
      // NÃO limpar o input - manter o valor igual ao GitHub PAT
      toast.success(
        t('settings.llm.keySaved', {
          provider: t(`settings.llm.providers.${provider}`),
        })
      )
    } catch (error) {
      console.error('Error saving key:', error)
      toast.error(t('settings.llm.keySaveError'))
    }
  }

  const handleDeleteKey = async (provider: LLMProvider) => {
    try {
      await deleteKey(provider)
      // Limpar apenas quando deletar
      setApiKeyInputs((prev) => ({ ...prev, [provider]: '' }))
    } catch (error) {
      console.error('Error deleting key:', error)
    }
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
              value={apiKeyInputs[value] || ''}
              onChange={(newValue) => handleChange(value, newValue)}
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
