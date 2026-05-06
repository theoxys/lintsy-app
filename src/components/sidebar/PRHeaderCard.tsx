import { ArrowLeft, ArrowsClockwise, ChatCircle, CheckCircle, XCircle } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { cn, formatDistanceToNow } from '@/lib/utils'

export type CIStatus = 'success' | 'failure' | 'pending' | 'none'
export type ReviewStatus = 'approved' | 'changes_requested' | 'review_required' | 'commented'

export interface PRHeaderData {
  id: number
  number: number
  title: string
  author: {
    login: string
    avatarUrl: string
  }
  additions: number
  deletions: number
  commentsCount: number
  ciStatus: CIStatus
  reviewStatus: ReviewStatus
  createdAt: string
}

interface PRHeaderCardProps {
  pr: PRHeaderData
  onBack: () => void
  className?: string
}

const ciStatusConfig: Record<CIStatus, { icon: typeof CheckCircle; color: string; bg: string }> = {
  success: {
    icon: CheckCircle,
    color: 'text-green-600',
    bg: 'bg-green-100 dark:bg-green-950/50',
  },
  failure: {
    icon: XCircle,
    color: 'text-red-600',
    bg: 'bg-red-100 dark:bg-red-950/50',
  },
  pending: {
    icon: ArrowsClockwise,
    color: 'text-yellow-600',
    bg: 'bg-yellow-100 dark:bg-yellow-950/50',
  },
  none: {
    icon: CheckCircle,
    color: 'text-gray-400',
    bg: 'bg-gray-100 dark:bg-gray-800',
  },
}

const reviewStatusConfig: Record<
  ReviewStatus,
  { labelKey: string; bg: string; border: string; text: string }
> = {
  approved: {
    labelKey: 'sidebar.reviewStatus.approved',
    bg: 'bg-green-100 dark:bg-green-950/50',
    border: 'border-green-200 dark:border-green-900',
    text: 'text-green-700 dark:text-green-400',
  },
  changes_requested: {
    labelKey: 'sidebar.reviewStatus.changesRequested',
    bg: 'bg-red-100 dark:bg-red-950/50',
    border: 'border-red-200 dark:border-red-900',
    text: 'text-red-700 dark:text-red-400',
  },
  review_required: {
    labelKey: 'sidebar.reviewStatus.reviewRequired',
    bg: 'bg-orange-100 dark:bg-orange-950/50',
    border: 'border-orange-200 dark:border-orange-900',
    text: 'text-orange-700 dark:text-orange-400',
  },
  commented: {
    labelKey: 'sidebar.reviewStatus.commented',
    bg: 'bg-blue-100 dark:bg-blue-950/50',
    border: 'border-blue-200 dark:border-blue-900',
    text: 'text-blue-700 dark:text-blue-400',
  },
}

export function PRHeaderCard({ pr, onBack, className }: PRHeaderCardProps) {
  const { t } = useTranslation()
  const ciConfig = ciStatusConfig[pr.ciStatus]
  const reviewConfig = reviewStatusConfig[pr.reviewStatus]
  const CIIcon = ciConfig.icon

  return (
    <div className={cn('border-b p-5 space-y-2', className)}>
      {/* Back Button */}
      <Button variant="outline" size="sm" onClick={onBack}>
        <ArrowLeft size={14} weight="bold" data-icon="inline-start" />
        {t('common.back')}
      </Button>

      {/* PR Title + CI Status */}
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-medium text-sm text-foreground line-clamp-3 leading-tight flex-1">
          {pr.title}
        </h2>
        <div className={cn('shrink-0 p-1 rounded', ciConfig.bg)}>
          <CIIcon size={16} weight="fill" className={ciConfig.color} />
        </div>
      </div>

      {/* PR Number + Author */}
      <p className="text-xs text-muted-foreground">
        #{pr.number} | {pr.author.login}
      </p>

      {/* Review Status Badge */}
      <span
        className={cn(
          'inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono border',
          reviewConfig.bg,
          reviewConfig.border,
          reviewConfig.text
        )}
      >
        {t(reviewConfig.labelKey)}
      </span>

      {/* Time */}
      <p className="text-xs text-muted-foreground">{formatDistanceToNow(pr.createdAt)}</p>

      {/* Stats */}
      <div className="flex items-center gap-3 pt-1">
        <span className="inline-flex items-center px-3 py-1 text-xs font-medium bg-green-50 dark:bg-green-950/50 border border-green-200 dark:border-green-900 text-green-700 dark:text-green-400">
          +{pr.additions} {t('sidebar.lines')}
        </span>
        <span className="inline-flex items-center px-3 py-1 text-xs font-medium bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-400">
          -{pr.deletions} {t('sidebar.lines')}
        </span>
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <ChatCircle size={14} weight="bold" />
          <span className="text-sm font-medium">{pr.commentsCount}</span>
        </div>
      </div>
    </div>
  )
}
