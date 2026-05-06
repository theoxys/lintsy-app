import { useTranslation } from 'react-i18next'
import { HomePRCard, type HomePRCardData } from './HomePRCard'
import { SkeletonHomePRCard } from './SkeletonHomePRCard'

interface PRGridProps {
  prs: HomePRCardData[]
  onSelectPR: (pr: HomePRCardData) => void
  isLoading?: boolean
}

export function PRGrid({ prs, onSelectPR, isLoading }: PRGridProps) {
  const { t } = useTranslation()

  if (isLoading) {
    return (
      <div className="w-full max-w-[1110px] mx-auto">
        <h2 className="text-xl font-semibold text-foreground mb-4">{t('home.recentPRs')}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <SkeletonHomePRCard />
          <SkeletonHomePRCard />
          <SkeletonHomePRCard />
          <SkeletonHomePRCard />
          <SkeletonHomePRCard />
          <SkeletonHomePRCard />
        </div>
      </div>
    )
  }

  if (prs.length === 0) {
    return (
      <div className="w-full max-w-[1110px] mx-auto">
        <h2 className="text-xl font-semibold text-foreground mb-4">{t('home.recentPRs')}</h2>
        <div className="flex items-center justify-center py-12">
          <div className="text-center space-y-2">
            <p className="text-sm text-muted-foreground">{t('home.noPRs')}</p>
            <p className="text-xs text-muted-foreground">{t('home.noPRsHint')}</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-[1110px] mx-auto">
      <h2 className="text-xl font-semibold text-foreground mb-4">{t('home.recentPRs')}</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {prs.map((pr) => (
          <HomePRCard key={pr.id} pr={pr} onClick={() => onSelectPR(pr)} />
        ))}
      </div>
    </div>
  )
}
