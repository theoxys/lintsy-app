import { invoke } from '@tauri-apps/api/core'

// Types for Settings
export interface Settings {
  id: number
  language: 'pt' | 'en'
  theme: 'light' | 'dark'
  github_pat: string | null
  selected_llm_provider: LLMProvider | null
  onboarding_completed: boolean
}

export type LLMProvider = 'claude' | 'openai' | 'gemini' | 'deepseek'

// Database Commands
export async function getSettings(): Promise<Settings | null> {
  return await invoke<Settings | null>('get_settings')
}

export async function saveSettings(settings: Settings): Promise<void> {
  return await invoke('save_settings', { settings })
}

export async function validateGithubToken(token: string): Promise<boolean> {
  return await invoke<boolean>('validate_github_token', { token })
}
