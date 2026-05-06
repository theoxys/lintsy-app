import { CaretDown, File } from '@phosphor-icons/react'
import { cn } from '@/lib/utils'

interface FileHeaderProps {
  path: string
  additions: number
  deletions: number
  isExpanded?: boolean
  onToggle?: () => void
}

export function FileHeader({
  path,
  additions,
  deletions,
  isExpanded = true,
  onToggle,
}: FileHeaderProps) {
  return (
    <div className="sticky top-0 z-10 bg-muted border-b flex items-center justify-between px-5 py-3">
      <div className="flex items-center gap-3">
        {onToggle && (
          <button type="button" onClick={onToggle} className="p-0.5 hover:bg-accent rounded">
            <CaretDown
              size={12}
              weight="bold"
              className={cn('text-foreground transition-transform', !isExpanded && '-rotate-90')}
            />
          </button>
        )}
        <File size={14} weight="bold" className="text-foreground" />
        <span className="font-medium text-sm text-foreground">{path}</span>
      </div>
      <div className="flex items-center gap-3">
        <span className="bg-green-50 dark:bg-green-950/50 px-2 py-1 text-xs font-medium text-green-700 dark:text-green-400">
          +{additions}
        </span>
        <span className="bg-red-50 dark:bg-red-950/50 px-2 py-1 text-xs font-medium text-red-700 dark:text-red-400">
          -{deletions}
        </span>
      </div>
    </div>
  )
}
