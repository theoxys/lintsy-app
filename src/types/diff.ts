export type DiffLineType = 'context' | 'added' | 'removed'

export interface DiffLine {
  type: DiffLineType
  oldLineNumber?: number
  newLineNumber?: number
  content: string
}

export interface DiffHunk {
  lines: DiffLine[]
}

export interface DiffFile {
  path: string
  oldPath?: string
  status: 'added' | 'removed' | 'modified' | 'renamed'
  additions: number
  deletions: number
  hunks: DiffHunk[]
}

export type CommentCategory = 'bug' | 'suggestion' | 'nitpick' | 'security' | 'performance'
export type CommentStatus = 'pending' | 'sent' | 'discarded'

export interface AIComment {
  id: number
  filePath: string
  lineNumber: number
  content: string
  originalContent: string
  category: CommentCategory
  status: CommentStatus
  githubCommentId?: number | null
  createdAt?: string
  updatedAt?: string
}

export interface GitHubComment {
  id: number
  body: string
  path: string
  line: number | null // null for outdated comments
  originalLine?: number // Original line for diffs that changed
  user: {
    login: string
    avatarUrl: string
  }
  createdAt: string
  inReplyToId?: number // For comment threads
}

export interface FileTreeItem {
  name: string
  path: string
  type: 'file' | 'folder'
  additions?: number
  deletions?: number
  children?: FileTreeItem[]
  isExpanded?: boolean
}
