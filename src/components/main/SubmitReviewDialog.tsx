import { ChatCircle, CheckCircle, CircleNotch, Info, Warning } from '@phosphor-icons/react'
import { useState } from 'react'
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
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import type { ReviewEvent } from '@/types/github'

interface SubmitReviewDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  pendingCommentsCount: number
  isSubmitting: boolean
  onSubmit: (event: ReviewEvent, body?: string) => Promise<void>
}

interface ReviewOption {
  value: ReviewEvent
  icon: React.ReactNode
  iconColor: string
  borderColor: string
}

const reviewOptions: ReviewOption[] = [
  {
    value: 'APPROVE',
    icon: <CheckCircle weight="fill" className="size-5" />,
    iconColor: 'text-green-500',
    borderColor: 'border-green-500',
  },
  {
    value: 'REQUEST_CHANGES',
    icon: <Warning weight="fill" className="size-5" />,
    iconColor: 'text-orange-500',
    borderColor: 'border-orange-500',
  },
  {
    value: 'COMMENT',
    icon: <ChatCircle weight="fill" className="size-5" />,
    iconColor: 'text-blue-500',
    borderColor: 'border-blue-500',
  },
]

export function SubmitReviewDialog({
  open,
  onOpenChange,
  pendingCommentsCount,
  isSubmitting,
  onSubmit,
}: SubmitReviewDialogProps) {
  const { t } = useTranslation()
  const [selectedEvent, setSelectedEvent] = useState<ReviewEvent>('COMMENT')
  const [body, setBody] = useState('')

  const handleSubmit = async () => {
    await onSubmit(selectedEvent, body.trim() || undefined)
  }

  const handleOpenChange = (newOpen: boolean) => {
    if (!isSubmitting) {
      onOpenChange(newOpen)
      if (!newOpen) {
        // Reset state when closing
        setSelectedEvent('COMMENT')
        setBody('')
      }
    }
  }

  const getEventLabel = (event: ReviewEvent) => {
    switch (event) {
      case 'APPROVE':
        return t('main.submitReview.event.approve')
      case 'REQUEST_CHANGES':
        return t('main.submitReview.event.requestChanges')
      case 'COMMENT':
        return t('main.submitReview.event.comment')
    }
  }

  const getEventDescription = (event: ReviewEvent) => {
    switch (event) {
      case 'APPROVE':
        return t('main.submitReview.event.approveDescription')
      case 'REQUEST_CHANGES':
        return t('main.submitReview.event.requestChangesDescription')
      case 'COMMENT':
        return t('main.submitReview.event.commentDescription')
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t('main.submitReview.title')}</DialogTitle>
          <DialogDescription>{t('main.submitReview.description')}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Review Event Options */}
          <div className="space-y-2">
            {reviewOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                disabled={isSubmitting}
                onClick={() => setSelectedEvent(option.value)}
                className={cn(
                  'w-full rounded-lg border-2 p-3 text-left transition-all',
                  'hover:bg-muted/50 disabled:cursor-not-allowed disabled:opacity-50',
                  selectedEvent === option.value
                    ? `${option.borderColor} bg-muted/30`
                    : 'border-border'
                )}
              >
                <div className="flex items-start gap-3">
                  <div className={cn('mt-0.5', option.iconColor)}>{option.icon}</div>
                  <div className="flex-1">
                    <div className="font-medium">{getEventLabel(option.value)}</div>
                    <div className="text-muted-foreground text-xs mt-0.5">
                      {getEventDescription(option.value)}
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Review Body */}
          <div className="space-y-2">
            <Label htmlFor="review-body">{t('main.submitReview.body')}</Label>
            <Textarea
              id="review-body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={t('main.submitReview.bodyPlaceholder')}
              disabled={isSubmitting}
              className="min-h-24 resize-none"
            />
          </div>

          {/* Pending Comments Info */}
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <Info className="size-4" />
            <span>
              {pendingCommentsCount > 0
                ? t('main.submitReview.pendingComments', { count: pendingCommentsCount })
                : t('main.submitReview.noPendingComments')}
            </span>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={isSubmitting}>
            {t('main.submitReview.cancel')}
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <CircleNotch className="size-4 animate-spin mr-2" />
                {t('main.submitReview.submitting')}
              </>
            ) : (
              t('main.submitReview.submit')
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
