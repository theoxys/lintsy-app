import {
  Bug,
  Code,
  Database,
  DeviceMobile,
  Lightning,
  Palette,
  Shield,
  Stack,
} from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import type {
  CreateReviewProfileInput,
  ProfileIcon,
  ProfileTemplate,
  ReviewProfile,
  UpdateReviewProfileInput,
} from '@/types/review-profile'

interface ProfileFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  profile?: ReviewProfile | null
  templates?: Array<ProfileTemplate>
  onSubmit: (data: CreateReviewProfileInput | UpdateReviewProfileInput) => Promise<void>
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

const allIcons: Array<ProfileIcon> = [
  'palette',
  'stack',
  'shield',
  'lightning',
  'bug',
  'code',
  'database',
  'device-mobile',
]

export function ProfileFormDialog({
  open,
  onOpenChange,
  profile,
  templates,
  onSubmit,
}: ProfileFormDialogProps) {
  const { t } = useTranslation()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [name, setName] = useState('')
  const [icon, setIcon] = useState<ProfileIcon>('code')
  const [prompt, setPrompt] = useState('')
  const [tags, setTags] = useState('')

  const [errors, setErrors] = useState<Record<string, string>>({})

  // Initialize form data when profile or open state changes
  useEffect(() => {
    if (open) {
      if (profile) {
        setName(profile.name)
        setIcon(profile.icon)
        setPrompt(profile.prompt)
        setTags(profile.tags.join(', '))
      } else {
        setName('')
        setIcon('code')
        setPrompt('')
        setTags('')
      }
      setErrors({})
    }
  }, [open, profile])

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!name.trim()) {
      newErrors.name = t('settings.profiles.validation.nameRequired')
    } else if (name.length < 3) {
      newErrors.name = t('settings.profiles.validation.nameMin')
    } else if (name.length > 50) {
      newErrors.name = t('settings.profiles.validation.nameMax')
    }

    if (!prompt.trim()) {
      newErrors.prompt = t('settings.profiles.validation.promptRequired')
    } else if (prompt.length < 20) {
      newErrors.prompt = t('settings.profiles.validation.promptMin')
    } else if (prompt.length > 2000) {
      newErrors.prompt = t('settings.profiles.validation.promptMax')
    }

    // Validate tags
    if (tags.trim()) {
      const tagArray = tags
        .split(',')
        .map((t) => t.trim())
        .filter((t) => t)
      for (const tag of tagArray) {
        if (tag.length < 2) {
          newErrors.tags = t('settings.profiles.validation.tagMin')
          break
        }
        if (tag.length > 20) {
          newErrors.tags = t('settings.profiles.validation.tagMax')
          break
        }
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validate()) return

    setIsSubmitting(true)
    try {
      const tagArray = tags.trim()
        ? tags
            .split(',')
            .map((t) => t.trim())
            .filter((t) => t)
        : []

      if (profile) {
        // Update
        await onSubmit({
          name,
          prompt,
          icon,
          tags: tagArray,
        })
      } else {
        // Create
        await onSubmit({
          name,
          prompt,
          icon,
          tags: tagArray,
          isDefault: false,
        })
      }
      onOpenChange(false)
    } catch (error) {
      console.error('Error submitting profile:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const applyTemplate = (template: ProfileTemplate) => {
    setName(template.name)
    setIcon(template.icon)
    setPrompt(template.prompt)
    setTags(template.tags.join(', '))
    setErrors({})
  }

  const hasErrors = Object.keys(errors).length > 0

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle>
              {profile ? t('settings.profiles.editProfile') : t('settings.profiles.createProfile')}
            </DialogTitle>
            {!profile && templates && templates.length > 0 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    {t('settings.profiles.useTemplate')}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>{t('settings.profiles.templates.title')}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {templates.map((template) => (
                    <DropdownMenuItem key={template.name} onClick={() => applyTemplate(template)}>
                      {template.name}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
          <DialogDescription>{t('settings.profiles.subtitle')}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Profile Name */}
          <div className="space-y-2">
            <Label htmlFor="profile-name">
              {t('settings.profiles.profileName')} <span className="text-red-500">*</span>
            </Label>
            <Input
              id="profile-name"
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                if (errors.name) {
                  const newErrors = { ...errors }
                  delete newErrors.name
                  setErrors(newErrors)
                }
              }}
              placeholder={t('settings.profiles.profileNamePlaceholder')}
              className={cn(errors.name && 'border-red-500')}
            />
            {errors.name && <p className="text-red-500 text-xs">{errors.name}</p>}
          </div>

          {/* Icon Selector */}
          <div className="space-y-2">
            <Label>{t('settings.profiles.icon')}</Label>
            <div className="grid grid-cols-8 gap-2">
              {allIcons.map((iconKey) => {
                const IconComponent = iconMap[iconKey]
                return (
                  <button
                    key={iconKey}
                    type="button"
                    onClick={() => setIcon(iconKey)}
                    className={cn(
                      'p-3 border-2 rounded-md hover:bg-accent transition-colors',
                      icon === iconKey
                        ? 'border-orange-500 bg-orange-50 dark:bg-orange-950'
                        : 'border-border'
                    )}
                  >
                    <IconComponent size={24} weight={icon === iconKey ? 'fill' : 'regular'} />
                  </button>
                )
              })}
            </div>
          </div>

          {/* Review Instructions */}
          <div className="space-y-2">
            <Label htmlFor="prompt">
              {t('settings.profiles.reviewInstructions')} <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="prompt"
              value={prompt}
              onChange={(e) => {
                setPrompt(e.target.value)
                if (errors.prompt) {
                  const newErrors = { ...errors }
                  delete newErrors.prompt
                  setErrors(newErrors)
                }
              }}
              placeholder={t('settings.profiles.reviewInstructionsPlaceholder')}
              className={cn('min-h-[150px] resize-y', errors.prompt && 'border-red-500')}
            />
            <p className="text-xs text-muted-foreground">
              {t('settings.profiles.reviewInstructionsHelper')}
            </p>
            {errors.prompt && <p className="text-red-500 text-xs">{errors.prompt}</p>}
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <Label htmlFor="tags">{t('settings.profiles.tagsOptional')}</Label>
            <Input
              id="tags"
              value={tags}
              onChange={(e) => {
                setTags(e.target.value)
                if (errors.tags) {
                  const newErrors = { ...errors }
                  delete newErrors.tags
                  setErrors(newErrors)
                }
              }}
              placeholder={t('settings.profiles.tagsPlaceholder')}
              className={cn(errors.tags && 'border-red-500')}
            />
            <p className="text-xs text-muted-foreground">{t('settings.profiles.tagsHelper')}</p>
            {errors.tags && <p className="text-red-500 text-xs">{errors.tags}</p>}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              {t('settings.profiles.cancel')}
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || hasErrors}
              className="bg-orange-600 hover:bg-orange-700"
            >
              {isSubmitting ? t('common.loading') : t('settings.profiles.saveProfile')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
