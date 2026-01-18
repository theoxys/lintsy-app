import { create } from 'zustand'
import { invoke } from '@tauri-apps/api/core'
import type { LLMProvider } from '@/types/settings'
import type { MaskedLLMKey } from '@/types/llm'

interface LlmKeysStore {
  // State
  keys: MaskedLLMKey[]
  isLoading: boolean
  error: string | null
  
  // Actions
  loadKeys: () => Promise<void>
  saveKey: (provider: LLMProvider, apiKey: string) => Promise<void>
  deleteKey: (provider: LLMProvider) => Promise<void>
  getConfiguredProviders: () => Promise<LLMProvider[]>
}

export const useLlmKeysStore = create<LlmKeysStore>((set, get) => ({
  // Initial state
  keys: [],
  isLoading: false,
  error: null,
  
  // Load all LLM keys
  loadKeys: async () => {
    set({ isLoading: true, error: null })
    try {
      const keys = await invoke<MaskedLLMKey[]>('get_llm_keys')
      set({ keys, isLoading: false })
    } catch (error) {
      console.error('Error loading LLM keys:', error)
      set({ error: String(error), isLoading: false })
    }
  },
  
  // Save or update LLM key
  saveKey: async (provider: LLMProvider, apiKey: string) => {
    set({ isLoading: true, error: null })
    try {
      await invoke('save_llm_key', { provider, apiKey })
      // Reload keys after saving
      await get().loadKeys()
    } catch (error) {
      console.error('Error saving LLM key:', error)
      set({ error: String(error), isLoading: false })
      throw error
    }
  },
  
  // Delete LLM key
  deleteKey: async (provider: LLMProvider) => {
    set({ isLoading: true, error: null })
    try {
      await invoke('delete_llm_key', { provider })
      // Reload keys after deletion
      await get().loadKeys()
    } catch (error) {
      console.error('Error deleting LLM key:', error)
      set({ error: String(error), isLoading: false })
      throw error
    }
  },
  
  // Get configured providers
  getConfiguredProviders: async () => {
    try {
      const providers = await invoke<string[]>('get_configured_providers')
      return providers as LLMProvider[]
    } catch (error) {
      console.error('Error getting configured providers:', error)
      return []
    }
  },
}))
