import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FileText, Plus } from '@phosphor-icons/react'
import { toast } from 'sonner'
import { ProfileCard } from './ProfileCard'
import { ProfileFormDialog } from './ProfileFormDialog'
import type { ReviewProfile } from '@/types/review-profile'
import { Button } from '@/components/ui/button'
import { useReviewProfilesStore } from '@/stores/reviewProfilesStore'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

export function ReviewProfilesSection() {
  const { t } = useTranslation()
  const {
    profiles,
    isLoading,
    templates,
    loadProfiles,
    loadTemplates,
    createProfile,
    updateProfile,
    deleteProfile,
  } = useReviewProfilesStore()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedProfile, setSelectedProfile] = useState<ReviewProfile | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [profileToDelete, setProfileToDelete] = useState<ReviewProfile | null>(null)

  useEffect(() => {
    loadProfiles()
    loadTemplates()
  }, [loadProfiles, loadTemplates])

  const handleCreateNew = () => {
    setSelectedProfile(null)
    setDialogOpen(true)
  }

  const handleEdit = (profile: ReviewProfile) => {
    setSelectedProfile(profile)
    setDialogOpen(true)
  }

  const handleDeleteClick = (profile: ReviewProfile) => {
    setProfileToDelete(profile)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!profileToDelete) return

    try {
      await deleteProfile(profileToDelete.id)
      toast.success(t('settings.profiles.deleteSuccess'))
    } catch (error) {
      toast.error(String(error))
    } finally {
      setDeleteDialogOpen(false)
      setProfileToDelete(null)
    }
  }

  const handleSubmit = async (data: any) => {
    try {
      if (selectedProfile) {
        await updateProfile(selectedProfile.id, data)
        toast.success(t('settings.profiles.updateSuccess'))
      } else {
        await createProfile(data)
        toast.success(t('settings.profiles.createSuccess'))
      }
    } catch (error) {
      toast.error(String(error))
      throw error
    }
  }

  const showEmptyState = !isLoading && (!profiles || profiles.length === 0)
  const showProfiles = !isLoading && profiles && profiles.length > 0

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <h2 className="text-3xl font-bold tracking-tight">
              {t('settings.profiles.title')}
            </h2>
            <p className="text-muted-foreground">
              {t('settings.profiles.subtitle')}
            </p>
          </div>
          <Button 
            onClick={handleCreateNew}
            className="bg-orange-600 hover:bg-orange-700"
          >
            <Plus size={20} className="mr-2" />
            {t('settings.profiles.newProfile')}
          </Button>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader className="pb-3">
                  <div className="flex items-start gap-3">
                    <div className="rounded-full bg-muted h-10 w-10" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-muted rounded w-1/2" />
                      <div className="h-3 bg-muted rounded w-1/3" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="h-3 bg-muted rounded" />
                    <div className="h-3 bg-muted rounded" />
                    <div className="h-3 bg-muted rounded w-2/3" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Empty State */}
        {showEmptyState && (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <FileText size={64} className="text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">
                {t('settings.profiles.emptyState.title')}
              </h3>
              <p className="text-muted-foreground text-center mb-4 max-w-sm">
                {t('settings.profiles.emptyState.description')}
              </p>
              <Button onClick={handleCreateNew} className="bg-orange-600 hover:bg-orange-700">
                <Plus size={20} className="mr-2" />
                {t('settings.profiles.emptyState.action')}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Profiles Grid */}
        {showProfiles && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {profiles.map((profile) => (
              <ProfileCard
                key={profile.id}
                profile={profile}
                onEdit={() => handleEdit(profile)}
                onDelete={() => handleDeleteClick(profile)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Form Dialog */}
      <ProfileFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        profile={selectedProfile}
        templates={templates || []}
        onSubmit={handleSubmit}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('settings.profiles.confirm.delete')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('settings.profiles.confirm.deleteWarning')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {t('common.delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
