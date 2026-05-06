import { CaretDown, CaretRight, File, Folder, FolderOpen } from '@phosphor-icons/react'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import type { FileTreeItem } from '@/types/diff'

interface FileTreeProps {
  items: FileTreeItem[]
  selectedPath?: string
  onSelectFile?: (path: string) => void
  level?: number
}

export function FileTree({ items, selectedPath, onSelectFile, level = 0 }: FileTreeProps) {
  return (
    <div className="space-y-0.5">
      {items.map((item) => (
        <FileTreeNode
          key={item.path}
          item={item}
          selectedPath={selectedPath}
          onSelectFile={onSelectFile}
          level={level}
        />
      ))}
    </div>
  )
}

interface FileTreeNodeProps {
  item: FileTreeItem
  selectedPath?: string
  onSelectFile?: (path: string) => void
  level: number
}

function FileTreeNode({ item, selectedPath, onSelectFile, level }: FileTreeNodeProps) {
  const [isExpanded, setIsExpanded] = useState(item.isExpanded ?? true)
  const isSelected = item.path === selectedPath
  const isFolder = item.type === 'folder'
  const paddingLeft = 8 + level * 28

  const handleClick = () => {
    if (isFolder) {
      setIsExpanded(!isExpanded)
    } else {
      onSelectFile?.(item.path)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={cn(
          'w-full flex items-center justify-between py-1.5 px-2 text-left transition-colors',
          isSelected
            ? 'bg-orange-50 dark:bg-orange-950/30 border-l-2 border-l-primary'
            : 'hover:bg-muted',
          isFolder && 'font-medium'
        )}
        style={{ paddingLeft }}
      >
        <div className="flex items-center gap-2 min-w-0">
          {isFolder ? (
            <>
              {isExpanded ? (
                <CaretDown size={12} weight="bold" className="text-muted-foreground shrink-0" />
              ) : (
                <CaretRight size={12} weight="bold" className="text-muted-foreground shrink-0" />
              )}
              {isExpanded ? (
                <FolderOpen size={14} weight="fill" className="text-amber-500 shrink-0" />
              ) : (
                <Folder size={14} weight="fill" className="text-amber-500 shrink-0" />
              )}
            </>
          ) : (
            <>
              <span className="w-3" /> {/* Spacer for alignment */}
              <File
                size={14}
                weight="fill"
                className={cn('shrink-0', isSelected ? 'text-primary' : 'text-blue-500')}
              />
            </>
          )}
          <span
            className={cn(
              'text-xs truncate',
              isSelected ? 'text-primary font-medium' : 'text-foreground'
            )}
          >
            {item.name}
          </span>
        </div>

        {/* File stats */}
        {!isFolder && (item.additions !== undefined || item.deletions !== undefined) && (
          <div className="flex items-center gap-1 shrink-0 ml-2">
            {item.additions !== undefined && item.additions > 0 && (
              <span className="text-xs text-green-600 dark:text-green-400">+{item.additions}</span>
            )}
            {item.deletions !== undefined && item.deletions > 0 && (
              <span className="text-xs text-red-600 dark:text-red-400">-{item.deletions}</span>
            )}
          </div>
        )}
      </button>

      {/* Children */}
      {isFolder && isExpanded && item.children && (
        <FileTree
          items={item.children}
          selectedPath={selectedPath}
          onSelectFile={onSelectFile}
          level={level + 1}
        />
      )}
    </>
  )
}
