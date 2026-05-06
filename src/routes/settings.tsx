import { ArrowLeft } from '@phosphor-icons/react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { AppearanceSection } from '@/components/settings/AppearanceSection'
import { LLMSection } from '@/components/settings/LLMSection'
import { ReviewProfilesSection } from '@/components/settings/ReviewProfilesSection'
import { TitleBar } from '@/components/TitleBar'
import { Button } from '@/components/ui/button'
import { useSettingsStore } from '@/stores/settingsStore'

export const Route = createFileRoute('/settings')({
  component: SettingsPage,
})

function SettingsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { settings, loadSettings } = useSettingsStore()

  useEffect(() => {
    loadSettings()
  }, [loadSettings])

  // Get user data from settings
  const user = settings?.github_username
    ? {
        name: settings.github_display_name || settings.github_username,
        login: settings.github_username,
        avatarUrl: settings.github_avatar_url || '',
      }
    : null

  return (
    <div className="min-h-screen bg-muted flex flex-col">
      <TitleBar user={user} />

      <div className="flex-1 overflow-auto">
        <div className="container mx-auto py-8 px-4 max-w-4xl">
          <div className="space-y-6">
            {/* Header with Back Button */}
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate({ to: '/' })}
                className="shrink-0"
              >
                <ArrowLeft size={20} />
              </Button>
              <div>
                <h1 className="text-3xl font-bold">{t('settings.title')}</h1>
                <p className="text-muted-foreground mt-1">
                  {t('settings.description', 'Manage your app preferences and settings')}
                </p>
              </div>
            </div>

            {/* Sections */}
            <div className="space-y-8">
              <AppearanceSection />
              <LLMSection />
              <ReviewProfilesSection />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
