export interface Settings {
  id: number
  language: 'pt' | 'en'
  theme: 'light' | 'dark'
  github_pat: string | null
  selected_llm_provider: LLMProvider | null
  onboarding_completed: boolean
  github_username: string | null
  github_avatar_url: string | null
  github_display_name: string | null
}

export type LLMProvider = 'claude' | 'openai' | 'gemini' | 'deepseek'

export interface PartialSettings {
  language?: 'pt' | 'en'
  theme?: 'light' | 'dark'
  github_pat?: string | null
  selected_llm_provider?: LLMProvider | null
  onboarding_completed?: boolean
  github_username?: string | null
  github_avatar_url?: string | null
  github_display_name?: string | null
}
