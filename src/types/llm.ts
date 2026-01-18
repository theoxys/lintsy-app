import type { LLMProvider } from './settings'

export interface LLMKey {
  id: number
  provider: LLMProvider
  apiKey: string
  createdAt?: string
}

export interface MaskedLLMKey {
  id: number
  provider: LLMProvider
  apiKeyMasked: string
  isConfigured: boolean
  createdAt?: string
}

export interface PartialLLMKey {
  provider: LLMProvider
  apiKey: string
}
