import { GitPullRequest } from '@phosphor-icons/react'
import { cn } from '@/lib/utils'

export interface PRCardData {
  id: number
  number: number
  title: string
  repository: string
  author: {
    login: string
    avatarUrl: string
  }
  additions: number
  deletions: number
  createdAt: string
}

interface PRCardProps {
  pr: PRCardData
  isSelected?: boolean
  onClick: () => void
}

export function PRCard({ pr, isSelected, onClick }: PRCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'w-full text-left p-3 rounded-lg transition-colors',
        'hover:bg-accent',
        isSelected && 'bg-accent'
      )}
    >
      <div className="flex items-start gap-3">
        <div className="shrink-0 mt-0.5">
          <GitPullRequest size={18} weight="bold" className="text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{pr.title}</p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {pr.repository} #{pr.number}
          </p>
          <div className="flex items-center gap-2 mt-1.5">
            <img src={pr.author.avatarUrl} alt={pr.author.login} className="size-4 rounded-full" />
            <span className="text-xs text-muted-foreground">{pr.author.login}</span>
            <span className="text-xs text-muted-foreground">·</span>
            <span className="text-xs text-green-600 dark:text-green-400">+{pr.additions}</span>
            <span className="text-xs text-red-600 dark:text-red-400">-{pr.deletions}</span>
          </div>
        </div>
      </div>
    </button>
  )
}
