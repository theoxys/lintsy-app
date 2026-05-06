import { useEffect, useRef, useState } from 'react'
import { useCodeHighlighter } from '@/hooks/useCodeHighlighter'
import { useTheme } from '@/hooks/useTheme'
import type { AIComment, DiffFile, GitHubComment } from '@/types/diff'
import { AICommentCard } from './AICommentCard'
import { DiffLine } from './DiffLine'
import { FileHeader } from './FileHeader'
import { GitHubCommentCard } from './GitHubCommentCard'

interface DiffViewerProps {
  files: DiffFile[]
  selectedFilePath?: string
  aiComments?: AIComment[]
  githubComments?: GitHubComment[]
  regeneratingIds?: Set<number>
  placingIds?: Set<number>
  onEditComment?: (comment: AIComment, newContent: string) => Promise<void>
  onRegenerateComment?: (comment: AIComment) => void
  onDiscardComment?: (comment: AIComment) => void
  onRestoreComment?: (comment: AIComment) => void
  onPlaceComment?: (comment: AIComment) => void
}

export function DiffViewer({
  files,
  selectedFilePath,
  aiComments = [],
  githubComments = [],
  regeneratingIds = new Set(),
  placingIds = new Set(),
  onEditComment,
  onRegenerateComment,
  onDiscardComment,
  onRestoreComment,
  onPlaceComment,
}: DiffViewerProps) {
  const [collapsedFiles, setCollapsedFiles] = useState<Set<string>>(new Set())
  const { highlightLine, isReady: isHighlighterReady } = useCodeHighlighter()
  const { theme } = useTheme()
  const fileRefs = useRef<Map<string, HTMLDivElement>>(new Map())

  // Scroll to selected file when it changes
  useEffect(() => {
    if (selectedFilePath) {
      const ref = fileRefs.current.get(selectedFilePath)
      if (ref) {
        // Expand the file if it's collapsed
        setCollapsedFiles((prev) => {
          if (prev.has(selectedFilePath)) {
            const next = new Set(prev)
            next.delete(selectedFilePath)
            return next
          }
          return prev
        })
        // Scroll to the file
        ref.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }
  }, [selectedFilePath])

  const toggleFile = (path: string) => {
    setCollapsedFiles((prev) => {
      const next = new Set(prev)
      if (next.has(path)) {
        next.delete(path)
      } else {
        next.add(path)
      }
      return next
    })
  }

  const getCommentsForLine = (filePath: string, lineNumber: number) => {
    const ai = aiComments.filter((c) => c.filePath === filePath && c.lineNumber === lineNumber)
    const github = githubComments.filter((c) => c.path === filePath && c.line === lineNumber)
    return { ai, github }
  }

  const getHighlightedContent = (content: string, filePath: string): string | undefined => {
    if (!isHighlighterReady) return undefined
    return highlightLine(content, filePath, theme)
  }

  return (
    <div className="flex-1 overflow-auto bg-background">
      {files.map((file) => {
        const isCollapsed = collapsedFiles.has(file.path)
        const isSelected = selectedFilePath === file.path

        return (
          <div
            key={file.path}
            ref={(el) => {
              if (el) fileRefs.current.set(file.path, el)
            }}
            className={`border-b ${isSelected ? 'ring-2 ring-primary ring-inset' : ''}`}
          >
            <FileHeader
              path={file.path}
              additions={file.additions}
              deletions={file.deletions}
              isExpanded={!isCollapsed}
              onToggle={() => toggleFile(file.path)}
            />

            {!isCollapsed && (
              <div>
                {file.hunks.map((hunk, hunkIndex) => (
                  <div key={`hunk-${hunkIndex}`}>
                    {hunk.lines.map((line, lineIndex) => {
                      const lineNumber = line.newLineNumber ?? line.oldLineNumber
                      const comments = lineNumber
                        ? getCommentsForLine(file.path, lineNumber)
                        : { ai: [], github: [] }

                      return (
                        <div key={`line-${hunkIndex}-${lineIndex}`}>
                          <DiffLine
                            type={line.type}
                            oldLineNumber={line.oldLineNumber}
                            newLineNumber={line.newLineNumber}
                            content={line.content}
                            highlightedContent={getHighlightedContent(line.content, file.path)}
                          />

                          {/* AI Comments */}
                          {comments.ai.map((comment) => (
                            <AICommentCard
                              key={`ai-${comment.id}`}
                              comment={comment}
                              isRegenerating={regeneratingIds.has(comment.id)}
                              isPlacing={placingIds.has(comment.id)}
                              onEdit={onEditComment}
                              onRegenerate={onRegenerateComment}
                              onDiscard={onDiscardComment}
                              onRestore={onRestoreComment}
                              onPlace={onPlaceComment}
                            />
                          ))}

                          {/* GitHub Comments */}
                          {comments.github.map((comment) => (
                            <GitHubCommentCard key={`gh-${comment.id}`} comment={comment} />
                          ))}
                        </div>
                      )
                    })}
                  </div>
                ))}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
