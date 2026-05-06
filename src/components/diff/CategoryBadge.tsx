import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import type { CommentCategory, CommentStatus } from '@/types/diff'

interface CategoryBadgeProps {
  category: CommentCategory
  className?: string
}

const categoryStyles: Record<CommentCategory, string> = {
  bug: 'bg-red-100 border-red-200 text-red-700 dark:bg-red-950/50 dark:border-red-900 dark:text-red-400',
  suggestion:
    'bg-orange-100 border-orange-200 text-orange-700 dark:bg-orange-950/50 dark:border-orange-900 dark:text-orange-400',
  nitpick:
    'bg-gray-100 border-gray-200 text-gray-700 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400',
  security:
    'bg-purple-100 border-purple-200 text-purple-700 dark:bg-purple-950/50 dark:border-purple-900 dark:text-purple-400',
  performance:
    'bg-blue-100 border-blue-200 text-blue-700 dark:bg-blue-950/50 dark:border-blue-900 dark:text-blue-400',
}

export function CategoryBadge({ category, className }: CategoryBadgeProps) {
  const { t } = useTranslation()

  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 text-xs font-mono border',
        categoryStyles[category],
        className
      )}
    >
      {t(`diff.categories.${category}`)}
    </span>
  )
}

interface StatusBadgeProps {
  status: CommentStatus
  className?: string
}

const statusStyles: Record<CommentStatus, string> = {
  pending:
    'bg-yellow-100 border-yellow-200 text-yellow-700 dark:bg-yellow-950/50 dark:border-yellow-900 dark:text-yellow-400',
  sent: 'bg-green-100 border-green-200 text-green-700 dark:bg-green-950/50 dark:border-green-900 dark:text-green-400',
  discarded:
    'bg-gray-100 border-gray-200 text-gray-500 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-500',
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const { t } = useTranslation()

  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 text-xs font-mono border',
        statusStyles[status],
        className
      )}
    >
      {t(`diff.status.${status}`)}
    </span>
  )
}
