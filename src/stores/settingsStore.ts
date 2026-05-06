import { invoke } from '@tauri-apps/api/core'
import { create } from 'zustand'
import type { LLMProvider, PartialSettings, Settings } from '@/types/settings'

interface SettingsStore {
  // State
  settings: Settings | null
  isLoading: boolean
  error: string | null

  // Actions
  loadSettings: () => Promise<void>
  updateSettings: (partial: PartialSettings) => Promise<void>
  setTheme: (theme: 'light' | 'dark') => Promise<void>
  setLanguage: (language: 'pt' | 'en') => Promise<void>
  setGithubPat: (pat: string | null) => Promise<void>
  setLLMProvider: (provider: LLMProvider | null) => Promise<void>
  setOnboardingCompleted: (completed: boolean) => Promise<void>
  setGithubProfile: (
    username: string | null,
    avatarUrl: string | null,
    displayName: string | null
  ) => Promise<void>
}

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  // Initial state
  settings: null,
  isLoading: false,
  error: null,

  // Load settings from database via SeaORM
  loadSettings: async () => {
    set({ isLoading: true, error: null })
    try {
      console.log('Loading settings from database...')
      const settings = await invoke<Settings>('get_settings')
      console.log('Settings loaded:', settings)
      set({ settings, isLoading: false })
    } catch (error) {
      console.error('Error loading settings:', error)
      set({ error: String(error), isLoading: false })
    }
  },

  // Update settings (partial update) via SeaORM
  updateSettings: async (partial: PartialSettings) => {
    const current = get().settings
    if (!current) return

    set({ isLoading: true, error: null })
    try {
      console.log('Updating settings:', partial)

      const updated = await invoke<Settings>('update_settings', {
        updates: partial,
      })

      console.log('Settings updated:', updated)
      set({ settings: updated, isLoading: false })
    } catch (error) {
      console.error('Error updating settings:', error)
      set({ error: String(error), isLoading: false })
    }
  },

  // Convenience methods for specific updates
  setTheme: async (theme) => {
    await get().updateSettings({ theme })
  },

  setLanguage: async (language) => {
    await get().updateSettings({ language })
  },

  setGithubPat: async (github_pat) => {
    await get().updateSettings({ github_pat })
  },

  setLLMProvider: async (selected_llm_provider) => {
    await get().updateSettings({ selected_llm_provider })
  },

  setOnboardingCompleted: async (onboarding_completed) => {
    await get().updateSettings({ onboarding_completed })
  },

  setGithubProfile: async (github_username, github_avatar_url, github_display_name) => {
    await get().updateSettings({
      github_username,
      github_avatar_url,
      github_display_name,
    })
  },
}))
