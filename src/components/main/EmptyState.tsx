import { GitPullRequest } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'

export function EmptyState() {
  const { t } = useTranslation()

  return (
    <div className="flex-1 flex items-center justify-center">
      <div className="text-center space-y-4 max-w-md px-8">
        <div className="mx-auto w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
          <GitPullRequest size={32} weight="duotone" className="text-primary" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-semibold">{t('main.emptyState.title')}</h2>
          <p className="text-sm text-muted-foreground">{t('main.emptyState.description')}</p>
        </div>
        <div className="pt-2 space-y-2">
          <p className="text-xs text-muted-foreground">{t('main.emptyState.hint1')}</p>
          <p className="text-xs text-muted-foreground">{t('main.emptyState.hint2')}</p>
        </div>
      </div>
    </div>
  )
}
