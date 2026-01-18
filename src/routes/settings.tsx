import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { ArrowLeft } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { AppearanceSection } from '@/components/settings/AppearanceSection'
import { LLMSection } from '@/components/settings/LLMSection'
import { ReviewProfilesSection } from '@/components/settings/ReviewProfilesSection'

export const Route = createFileRoute('/settings')({
  component: SettingsPage,
})

function SettingsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  
  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      <div className="space-y-6">
        {/* Header with Back Button */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate({ to: '..' })}
            className="shrink-0"
          >
            <ArrowLeft size={20} />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">{t('settings.title')}</h1>
            <p className="text-muted-foreground mt-1">
              Gerencie suas preferências e configurações do aplicativo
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
  )
}
