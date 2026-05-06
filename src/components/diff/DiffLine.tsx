import { cn } from '@/lib/utils'
import type { DiffLineType } from '@/types/diff'

interface DiffLineProps {
  type: DiffLineType
  oldLineNumber?: number
  newLineNumber?: number
  content: string
  highlightedContent?: string
}

export function DiffLine({
  type,
  oldLineNumber,
  newLineNumber,
  content,
  highlightedContent,
}: DiffLineProps) {
  const lineStyles = {
    context: {
      row: '',
      oldGutter: 'bg-muted border-r border-border',
      newGutter: 'bg-muted border-r border-border',
      lineNumber: 'text-muted-foreground',
      content: 'text-foreground',
    },
    added: {
      row: 'bg-green-50 dark:bg-green-950/30',
      oldGutter:
        'bg-green-100 dark:bg-green-950/50 border-r border-green-200 dark:border-green-900',
      newGutter:
        'bg-green-100 dark:bg-green-950/50 border-r border-green-200 dark:border-green-900',
      lineNumber: 'text-green-600 dark:text-green-400',
      content: '',
    },
    removed: {
      row: 'bg-red-50 dark:bg-red-950/30',
      oldGutter: 'bg-red-100 dark:bg-red-950/50 border-r border-red-200 dark:border-red-900',
      newGutter: 'bg-red-100 dark:bg-red-950/50 border-r border-red-200 dark:border-red-900',
      lineNumber: 'text-red-600 dark:text-red-400',
      content: '',
    },
  }

  const styles = lineStyles[type]

  return (
    <div className={cn('flex items-stretch', styles.row)}>
      {/* Old line number */}
      <div
        className={cn(
          'w-12 shrink-0 flex items-center justify-end pr-3 py-1 text-xs font-mono select-none',
          styles.oldGutter,
          styles.lineNumber
        )}
      >
        {oldLineNumber ?? ''}
      </div>
      {/* New line number */}
      <div
        className={cn(
          'w-12 shrink-0 flex items-center justify-end pr-3 py-1 text-xs font-mono select-none',
          styles.newGutter,
          styles.lineNumber
        )}
      >
        {newLineNumber ?? ''}
      </div>
      {/* Content */}
      {highlightedContent ? (
        <div
          className={cn('flex-1 py-1 px-4 font-mono text-xs whitespace-pre', styles.content)}
          dangerouslySetInnerHTML={{ __html: highlightedContent }}
        />
      ) : (
        <div className={cn('flex-1 py-1 px-4 font-mono text-xs whitespace-pre', styles.content)}>
          {content}
        </div>
      )}
    </div>
  )
}
