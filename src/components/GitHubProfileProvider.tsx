import { invoke } from '@tauri-apps/api/core'
import { type ReactNode, useEffect, useRef } from 'react'
import { useSettingsStore } from '@/stores/settingsStore'
import type { GitHubUser } from '@/types/github'

interface GitHubProfileProviderProps {
  children: ReactNode
}

export function GitHubProfileProvider({ children }: GitHubProfileProviderProps) {
  const settings = useSettingsStore((state) => state.settings)
  const setGithubProfile = useSettingsStore((state) => state.setGithubProfile)
  const hasFetched = useRef(false)

  useEffect(() => {
    async function fetchProfileIfNeeded() {
      // Skip if no settings loaded yet
      if (!settings) return

      // Skip if no GitHub PAT configured
      if (!settings.github_pat) return

      // Skip if profile already exists
      if (settings.github_username) return

      // Skip if we already tried to fetch in this session
      if (hasFetched.current) return

      hasFetched.current = true

      try {
        console.log('[GitHubProfileProvider] Fetching GitHub profile...')
        const user = await invoke<GitHubUser>('fetch_github_user')
        console.log('[GitHubProfileProvider] Profile fetched:', user.login)

        await setGithubProfile(user.login, user.avatar_url, user.name)
        console.log('[GitHubProfileProvider] Profile saved to database')
      } catch (error) {
        console.error('[GitHubProfileProvider] Failed to fetch profile:', error)
        // Don't retry on error - user may need to re-authenticate
      }
    }

    fetchProfileIfNeeded()
  }, [settings, setGithubProfile])

  return <>{children}</>
}
