import { 
  Bug, 
  Code, 
  Database, 
  DeviceMobile, 
  Lightning, 
  Palette, 
  PencilSimple, 
  Shield, 
  Stack, 
  Trash 
} from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import { formatDistanceToNow } from 'date-fns'
import { enUS, ptBR } from 'date-fns/locale'
import type { ProfileIcon, ReviewProfile } from '@/types/review-profile'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface ProfileCardProps {
  profile: ReviewProfile
  onEdit: () => void
  onDelete: () => void
}

const iconMap: Record<ProfileIcon, React.ElementType> = {
  palette: Palette,
  stack: Stack,
  shield: Shield,
  lightning: Lightning,
  bug: Bug,
  code: Code,
  database: Database,
  'device-mobile': DeviceMobile,
}

const iconColorMap: Record<ProfileIcon, string> = {
  palette: 'bg-blue-500',
  stack: 'bg-emerald-500',
  shield: 'bg-red-500',
  lightning: 'bg-purple-500',
  bug: 'bg-orange-500',
  code: 'bg-cyan-500',
  database: 'bg-emerald-600',
  'device-mobile': 'bg-pink-500',
}

const tagColorMap: Record<string, string> = {
  React: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
  CSS: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
  A11y: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
  'Node.js': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300',
  API: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300',
  Database: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-300',
  Security: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
  OWASP: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
  Auth: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
  Optimization: 'bg-violet-100 text-violet-800 dark:bg-violet-900 dark:text-violet-300',
  Caching: 'bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-900 dark:text-fuchsia-300',
}

export function ProfileCard({ profile, onEdit, onDelete }: ProfileCardProps) {
  const { t, i18n } = useTranslation()
  const Icon = iconMap[profile.icon]
  const iconColor = iconColorMap[profile.icon]

  const getRelativeTime = () => {
    if (!profile.updatedAt) return ''
    try {
      const locale = i18n.language === 'pt' ? ptBR : enUS
      const distance = formatDistanceToNow(new Date(profile.updatedAt), { locale })
      return `${t('settings.profiles.lastModified')}: ${distance} ${t('settings.profiles.daysAgo')}`
    } catch {
      return ''
    }
  }

  return (
    <Card className="relative">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3 flex-1">
            <div className={`rounded-full p-2 ${iconColor}`}>
              <Icon size={24} weight="fill" className="text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <CardTitle className="text-lg">{profile.name}</CardTitle>
                {profile.isDefault && (
                  <Badge variant="secondary" className="text-xs">
                    {t('settings.profiles.isDefault')}
                  </Badge>
                )}
              </div>
              {profile.updatedAt && (
                <CardDescription className="text-xs mt-1">
                  {getRelativeTime()}
                </CardDescription>
              )}
            </div>
          </div>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={onEdit}
            >
              <PencilSimple size={18} />
              <span className="sr-only">{t('settings.profiles.editProfile')}</span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 hover:bg-destructive hover:text-destructive-foreground"
              onClick={onDelete}
              disabled={profile.isDefault}
            >
              <Trash size={18} />
              <span className="sr-only">{t('settings.profiles.deleteProfile')}</span>
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-3 whitespace-pre-wrap">
          {profile.prompt}
        </p>
        {profile.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {profile.tags.map((tag) => (
              <Badge
                key={tag}
                variant="outline"
                className={`text-xs ${tagColorMap[tag] || 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'}`}
              >
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
