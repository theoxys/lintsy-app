import { Check, Eye, EyeSlash, Trash, X } from '@phosphor-icons/react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useValidateApiKey } from '@/hooks/useValidateApiKey'
import type { LLMProvider } from '@/types/settings'

interface APIKeyInputProps {
  provider: LLMProvider
  label: string
  value: string
  onChange: (value: string) => void
  onSave: () => Promise<void>
  onDelete: () => Promise<void>
  isConfigured: boolean
  isLoading?: boolean
}

export function APIKeyInput({
  provider,
  label,
  value,
  onChange,
  onSave,
  onDelete,
  isConfigured,
  isLoading = false,
}: APIKeyInputProps) {
  const { t } = useTranslation()
  const [showKey, setShowKey] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const { validateApiKey, isValidating, validationError } = useValidateApiKey()
  const [localValidation, setLocalValidation] = useState<boolean | null>(null)

  const handleValidate = async () => {
    if (!value || !value.trim()) {
      setLocalValidation(null)
      return
    }
    const isValid = await validateApiKey(provider, value)
    setLocalValidation(isValid)
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      await onSave()
      setLocalValidation(null)
    } catch (error) {
      console.error('Error saving key:', error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      await onDelete()
      onChange('')
      setLocalValidation(null)
    } catch (error) {
      console.error('Error deleting key:', error)
    } finally {
      setIsDeleting(false)
    }
  }

  const showValidationIcon = localValidation !== null && value && value.trim()

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label htmlFor={`${provider}-key`} className="text-sm font-medium">
          {label}
        </Label>
        {isConfigured && (
          <div className="flex items-center gap-1 text-xs text-green-600 dark:text-green-400">
            <Check size={14} weight="bold" />
            <span>{t('settings.llm.configured')}</span>
          </div>
        )}
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Input
            id={`${provider}-key`}
            type={showKey ? 'text' : 'password'}
            placeholder={t('settings.llm.apiKeyPlaceholder')}
            value={value || ''}
            onChange={(e) => {
              onChange(e.target.value)
              setLocalValidation(null)
            }}
            onBlur={handleValidate}
            className={`pr-10 ${
              showValidationIcon
                ? localValidation
                  ? 'border-green-500 focus-visible:ring-green-500'
                  : 'border-red-500 focus-visible:ring-red-500'
                : ''
            }`}
          />

          {showValidationIcon && (
            <div className="absolute right-10 top-1/2 -translate-y-1/2">
              {localValidation ? (
                <Check size={16} weight="bold" className="text-green-600" />
              ) : (
                <X size={16} weight="bold" className="text-red-600" />
              )}
            </div>
          )}

          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute right-0 top-0 h-full px-3"
            onClick={() => setShowKey(!showKey)}
          >
            {showKey ? <EyeSlash size={18} /> : <Eye size={18} />}
          </Button>
        </div>

        <Button
          onClick={handleSave}
          disabled={!value || !value.trim() || isSaving || isValidating || isLoading}
          size="default"
        >
          {isSaving ? t('common.loading') : t('common.save')}
        </Button>

        {isConfigured && (
          <Button
            onClick={handleDelete}
            disabled={isDeleting || isLoading}
            variant="destructive"
            size="icon"
          >
            {isDeleting ? '...' : <Trash size={18} />}
          </Button>
        )}
      </div>

      {validationError && (
        <p className="text-xs text-red-600 dark:text-red-400">{validationError}</p>
      )}
    </div>
  )
}
