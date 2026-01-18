import { useState } from 'react'
import { invoke } from '@tauri-apps/api/core'
import type { LLMProvider } from '@/types/settings'

export function useValidateApiKey() {
  const [isValidating, setIsValidating] = useState(false)
  const [validationError, setValidationError] = useState<string | null>(null)

  const validateApiKey = async (provider: LLMProvider, apiKey: string): Promise<boolean> => {
    setIsValidating(true)
    setValidationError(null)
    
    try {
      const isValid = await invoke<boolean>('validate_api_key_format', { provider, apiKey })
      
      if (!isValid) {
        setValidationError('Invalid API key format for this provider')
      }
      
      return isValid
    } catch (error) {
      console.error('Error validating API key:', error)
      setValidationError(String(error))
      return false
    } finally {
      setIsValidating(false)
    }
  }

  return {
    validateApiKey,
    isValidating,
    validationError,
  }
}
