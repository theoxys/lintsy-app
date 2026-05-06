import {
  ArrowCounterClockwise,
  ArrowsClockwise,
  Check,
  CircleNotch,
  PaperPlaneTilt,
  PencilSimple,
  Trash,
  X,
} from '@phosphor-icons/react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import type { AIComment } from '@/types/diff'
import { CategoryBadge, StatusBadge } from './CategoryBadge'

interface AICommentCardProps {
  comment: AIComment
  isRegenerating?: boolean
  isPlacing?: boolean
  onEdit?: (comment: AIComment, newContent: string) => Promise<void>
  onRegenerate?: (comment: AIComment) => void
  onDiscard?: (comment: AIComment) => void
  onRestore?: (comment: AIComment) => void
  onPlace?: (comment: AIComment) => void
  className?: string
}

export function AICommentCard({
  comment,
  isRegenerating = false,
  isPlacing = false,
  onEdit,
  onRegenerate,
  onDiscard,
  onRestore,
  onPlace,
  className,
}: AICommentCardProps) {
  const { t } = useTranslation()
  const [isEditing, setIsEditing] = useState(false)
  const [editContent, setEditContent] = useState(comment.content)
  const [isSaving, setIsSaving] = useState(false)

  const isDiscarded = comment.status === 'discarded'
  const isSent = comment.status === 'sent'
  const isPending = comment.status === 'pending'
  const isEdited = comment.content !== comment.originalContent
  const isBusy = isRegenerating || isPlacing || isSaving

  const handleStartEdit = () => {
    setEditContent(comment.content)
    setIsEditing(true)
  }

  const handleCancelEdit = () => {
    setEditContent(comment.content)
    setIsEditing(false)
  }

  const handleSaveEdit = async () => {
    if (!onEdit || editContent === comment.content) {
      setIsEditing(false)
      return
    }

    setIsSaving(true)
    try {
      await onEdit(comment, editContent)
      setIsEditing(false)
    } finally {
      setIsSaving(false)
    }
  }

  const handleDiscard = () => {
    onDiscard?.(comment)
  }

  return (
    <div
      className={cn(
        'border-l-4 border-l-primary bg-orange-50 dark:bg-orange-950/20 px-5 py-4 space-y-3',
        isDiscarded && 'opacity-50',
        isSent && 'border-l-green-500',
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-2">
        <div
          className={cn(
            'size-6 rounded flex items-center justify-center',
            isSent ? 'bg-green-500' : 'bg-primary'
          )}
        >
          <svg
            width="15"
            height="12"
            viewBox="0 0 15 12"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Lintsy AI"
          >
            <path
              d="M7.5 0L9.18 4.36L14 4.64L10.36 7.64L11.54 12L7.5 9.27L3.46 12L4.64 7.64L1 4.64L5.82 4.36L7.5 0Z"
              fill="white"
            />
          </svg>
        </div>
        <span className="font-bold text-xs text-foreground">Lintsy AI</span>
        <CategoryBadge category={comment.category} />
        {!isPending && <StatusBadge status={comment.status} />}
        {isEdited && isPending && (
          <span className="text-xs text-muted-foreground italic">{t('diff.edited')}</span>
        )}
      </div>

      {/* Content */}
      {isEditing ? (
        <Textarea
          value={editContent}
          onChange={(e) => setEditContent(e.target.value)}
          className="min-h-[100px] font-mono text-sm"
          disabled={isSaving}
        />
      ) : (
        <p className="text-sm text-foreground font-mono leading-relaxed whitespace-pre-wrap">
          {comment.content}
        </p>
      )}

      {/* Actions for pending comments */}
      {isPending && (
        <div className="flex items-center gap-2">
          {isEditing ? (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={handleSaveEdit}
                disabled={isSaving || editContent === comment.content}
              >
                <Check size={12} weight="bold" data-icon="inline-start" />
                {t('diff.actions.save')}
              </Button>
              <Button variant="outline" size="sm" onClick={handleCancelEdit} disabled={isSaving}>
                <X size={12} weight="bold" data-icon="inline-start" />
                {t('diff.actions.cancel')}
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" size="sm" onClick={handleStartEdit} disabled={isBusy}>
                <PencilSimple size={12} weight="bold" data-icon="inline-start" />
                {t('diff.actions.edit')}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onRegenerate?.(comment)}
                disabled={isBusy}
              >
                {isRegenerating ? (
                  <CircleNotch
                    size={12}
                    weight="bold"
                    data-icon="inline-start"
                    className="animate-spin"
                  />
                ) : (
                  <ArrowsClockwise size={12} weight="bold" data-icon="inline-start" />
                )}
                {isRegenerating ? t('diff.actions.regenerating') : t('diff.actions.regenerate')}
              </Button>

              {/* Discard with confirmation dialog */}
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" size="sm" disabled={isBusy}>
                    <Trash size={12} weight="bold" data-icon="inline-start" />
                    {t('diff.actions.discard')}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>{t('diff.confirmDiscard.title')}</AlertDialogTitle>
                    <AlertDialogDescription>
                      {t('diff.confirmDiscard.description')}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDiscard}>
                      {t('diff.actions.discard')}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>

              <Button size="sm" onClick={() => onPlace?.(comment)} disabled={isBusy}>
                {isPlacing ? (
                  <CircleNotch
                    size={12}
                    weight="bold"
                    data-icon="inline-start"
                    className="animate-spin"
                  />
                ) : (
                  <PaperPlaneTilt size={12} weight="bold" data-icon="inline-start" />
                )}
                {isPlacing ? t('diff.actions.placing') : t('diff.actions.placeComment')}
              </Button>
            </>
          )}
        </div>
      )}

      {/* Actions for discarded comments - Undo button */}
      {isDiscarded && (
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => onRestore?.(comment)}>
            <ArrowCounterClockwise size={12} weight="bold" data-icon="inline-start" />
            {t('diff.actions.undo')}
          </Button>
        </div>
      )}
    </div>
  )
}
