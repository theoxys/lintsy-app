import { ArrowsClockwise } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import type { PRCardData } from './PRCard'
import { PRCard } from './PRCard'
import { SkeletonPRCard } from './SkeletonPRCard'

export type { PRCardData }

interface PRListProps {
  prs: PRCardData[]
  selectedPRId?: number
  onSelectPR: (pr: PRCardData) => void
  onRefresh?: () => void
  isLoading?: boolean
  isRefreshing?: boolean
}

export function PRList({
  prs,
  selectedPRId,
  onSelectPR,
  onRefresh,
  isLoading,
  isRefreshing,
}: PRListProps) {
  const { t } = useTranslation()

  if (isLoading) {
    return (
      <div className="flex-1 overflow-y-auto p-5">
        {/* Header with spinner */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-foreground">{t('main.sidebar.prsToReview')}</h3>
          <Spinner size="xs" />
        </div>
        {/* Skeleton cards */}
        <div className="space-y-1">
          <SkeletonPRCard />
          <SkeletonPRCard />
          <SkeletonPRCard />
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-foreground">{t('main.sidebar.prsToReview')}</h3>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground font-medium">({prs.length})</span>
          {onRefresh && (
            <Button
              variant="ghost"
              size="icon-xs"
              onClick={onRefresh}
              disabled={isRefreshing}
              title={t('main.sidebar.refresh')}
            >
              <ArrowsClockwise
                size={14}
                weight="bold"
                className={isRefreshing ? 'animate-spin' : ''}
              />
            </Button>
          )}
        </div>
      </div>

      {prs.length === 0 ? (
        <div className="flex items-center justify-center py-8">
          <div className="text-center space-y-1">
            <p className="text-sm text-muted-foreground">{t('main.sidebar.noPRs')}</p>
            <p className="text-xs text-muted-foreground">{t('main.sidebar.noPRsHint')}</p>
          </div>
        </div>
      ) : (
        <div className="space-y-1">
          {prs.map((pr) => (
            <PRCard
              key={pr.id}
              pr={pr}
              isSelected={selectedPRId === pr.id}
              onClick={() => onSelectPR(pr)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
