import { invoke } from '@tauri-apps/api/core'
import { useCallback, useState } from 'react'
import type { DiffFile, DiffHunk, DiffLine, FileTreeItem, GitHubComment } from '@/types/diff'
import type { ParsedPRUrl, PRComment, PRFile, PullRequest } from '@/types/github'

interface UseFetchPRResult {
  fetchPR: (url: string) => Promise<PullRequest | null>
  isLoading: boolean
  error: string | null
}

interface UseUserReviewRequestsResult {
  prs: PullRequest[]
  isLoading: boolean
  error: string | null
  refresh: () => Promise<void>
}

/**
 * Hook to fetch a single PR by URL
 */
export function useFetchPR(): UseFetchPRResult {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchPR = useCallback(async (url: string): Promise<PullRequest | null> => {
    setIsLoading(true)
    setError(null)

    try {
      // Parse the URL to extract owner, repo, and PR number
      const parsed = await invoke<ParsedPRUrl>('parse_github_pr_url', {
        url,
      })

      // Fetch the PR details
      const pr = await invoke<PullRequest>('fetch_pr_details', {
        owner: parsed.owner,
        repo: parsed.repo,
        number: parsed.number,
      })

      setIsLoading(false)
      return pr
    } catch (err) {
      const errorMessage = String(err)
      setError(errorMessage)
      setIsLoading(false)
      return null
    }
  }, [])

  return { fetchPR, isLoading, error }
}

/**
 * Hook to fetch PRs where the user is requested as a reviewer
 */
export function useUserReviewRequests(): UseUserReviewRequestsResult {
  const [prs, setPrs] = useState<PullRequest[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const result = await invoke<PullRequest[]>('fetch_user_review_requests')
      setPrs(result)
      setIsLoading(false)
    } catch (err) {
      const errorMessage = String(err)
      setError(errorMessage)
      setIsLoading(false)
    }
  }, [])

  return { prs, isLoading, error, refresh }
}

// ============================================================================
// PR Files / Diff Hook
// ============================================================================

interface UsePRFilesResult {
  files: DiffFile[]
  fileTree: FileTreeItem[]
  isLoading: boolean
  error: string | null
  fetchFiles: (owner: string, repo: string, number: number) => Promise<void>
  clearFiles: () => void
}

/**
 * Parse a GitHub unified diff patch into DiffHunk structure
 */
function parsePatch(patch: string): DiffHunk[] {
  if (!patch) return []

  const lines = patch.split('\n')
  const hunks: DiffHunk[] = []
  let currentHunk: DiffLine[] = []
  let oldLine = 0
  let newLine = 0

  for (const line of lines) {
    // Hunk header: @@ -start,count +start,count @@
    if (line.startsWith('@@')) {
      if (currentHunk.length > 0) {
        hunks.push({ lines: currentHunk })
        currentHunk = []
      }

      // Parse the hunk header to get line numbers
      const match = line.match(/@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/)
      if (match) {
        oldLine = parseInt(match[1], 10)
        newLine = parseInt(match[2], 10)
      }
      continue
    }

    // Skip empty lines at the start (before first hunk)
    if (currentHunk.length === 0 && hunks.length === 0 && !line) continue

    if (line.startsWith('+')) {
      currentHunk.push({
        type: 'added',
        newLineNumber: newLine,
        content: line.substring(1),
      })
      newLine++
    } else if (line.startsWith('-')) {
      currentHunk.push({
        type: 'removed',
        oldLineNumber: oldLine,
        content: line.substring(1),
      })
      oldLine++
    } else {
      // Context line (starts with space or is empty)
      const content = line.startsWith(' ') ? line.substring(1) : line
      currentHunk.push({
        type: 'context',
        oldLineNumber: oldLine,
        newLineNumber: newLine,
        content,
      })
      oldLine++
      newLine++
    }
  }

  if (currentHunk.length > 0) {
    hunks.push({ lines: currentHunk })
  }

  return hunks
}

/**
 * Convert PRFile status to DiffFile status
 */
function mapFileStatus(status: string): DiffFile['status'] {
  switch (status) {
    case 'added':
      return 'added'
    case 'removed':
      return 'removed'
    case 'renamed':
      return 'renamed'
    default:
      return 'modified'
  }
}

/**
 * Convert PRFiles to DiffFiles
 */
function prFilesToDiffFiles(prFiles: PRFile[]): DiffFile[] {
  return prFiles.map((file) => ({
    path: file.filename,
    oldPath: file.previous_filename || undefined,
    status: mapFileStatus(file.status),
    additions: file.additions,
    deletions: file.deletions,
    hunks: file.patch ? parsePatch(file.patch) : [],
  }))
}

/**
 * Build file tree from flat list of file paths
 */
function buildFileTree(files: DiffFile[]): FileTreeItem[] {
  const root: FileTreeItem[] = []
  const folderMap = new Map<string, FileTreeItem>()

  // Sort files by path for consistent ordering
  const sortedFiles = [...files].sort((a, b) => a.path.localeCompare(b.path))

  for (const file of sortedFiles) {
    const parts = file.path.split('/')
    let currentPath = ''
    let currentLevel = root

    // Create folders for all path segments except the last (which is the file)
    for (let i = 0; i < parts.length - 1; i++) {
      const part = parts[i]
      currentPath = currentPath ? `${currentPath}/${part}` : part

      let folder = folderMap.get(currentPath)
      if (!folder) {
        folder = {
          name: part,
          path: currentPath,
          type: 'folder',
          children: [],
          isExpanded: true,
        }
        folderMap.set(currentPath, folder)
        currentLevel.push(folder)
      }
      currentLevel = folder.children!
    }

    // Add the file
    const fileName = parts[parts.length - 1]
    currentLevel.push({
      name: fileName,
      path: file.path,
      type: 'file',
      additions: file.additions,
      deletions: file.deletions,
    })
  }

  // Calculate folder additions/deletions
  function calculateFolderStats(items: FileTreeItem[]): {
    additions: number
    deletions: number
  } {
    let additions = 0
    let deletions = 0

    for (const item of items) {
      if (item.type === 'file') {
        additions += item.additions || 0
        deletions += item.deletions || 0
      } else if (item.children) {
        const childStats = calculateFolderStats(item.children)
        item.additions = childStats.additions
        item.deletions = childStats.deletions
        additions += childStats.additions
        deletions += childStats.deletions
      }
    }

    return { additions, deletions }
  }

  calculateFolderStats(root)

  return root
}

/**
 * Hook to fetch PR files and build diff data
 */
export function usePRFiles(): UsePRFilesResult {
  const [files, setFiles] = useState<DiffFile[]>([])
  const [fileTree, setFileTree] = useState<FileTreeItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchFiles = useCallback(async (owner: string, repo: string, number: number) => {
    setIsLoading(true)
    setError(null)

    try {
      const prFiles = await invoke<PRFile[]>('fetch_pr_files', {
        owner,
        repo,
        number,
      })

      const diffFiles = prFilesToDiffFiles(prFiles)
      const tree = buildFileTree(diffFiles)

      setFiles(diffFiles)
      setFileTree(tree)
      setIsLoading(false)
    } catch (err) {
      const errorMessage = String(err)
      setError(errorMessage)
      setIsLoading(false)
    }
  }, [])

  const clearFiles = useCallback(() => {
    setFiles([])
    setFileTree([])
    setError(null)
  }, [])

  return { files, fileTree, isLoading, error, fetchFiles, clearFiles }
}

// ============================================================================
// PR Comments Hook
// ============================================================================

interface UsePRCommentsResult {
  comments: GitHubComment[]
  isLoading: boolean
  error: string | null
  fetchComments: (owner: string, repo: string, number: number) => Promise<void>
  clearComments: () => void
}

/**
 * Convert PRComment from API to GitHubComment type
 */
function prCommentToGitHubComment(comment: PRComment): GitHubComment {
  return {
    id: comment.id,
    body: comment.body,
    path: comment.path,
    line: comment.line,
    originalLine: comment.original_line ?? undefined,
    user: {
      login: comment.user.login,
      avatarUrl: comment.user.avatar_url,
    },
    createdAt: comment.created_at,
    inReplyToId: comment.in_reply_to_id ?? undefined,
  }
}

/**
 * Hook to fetch PR comments (review comments on specific lines)
 */
export function usePRComments(): UsePRCommentsResult {
  const [comments, setComments] = useState<GitHubComment[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchComments = useCallback(async (owner: string, repo: string, number: number) => {
    setIsLoading(true)
    setError(null)

    try {
      const prComments = await invoke<PRComment[]>('fetch_pr_comments', {
        owner,
        repo,
        number,
      })

      const githubComments = prComments.map(prCommentToGitHubComment)
      setComments(githubComments)
      setIsLoading(false)
    } catch (err) {
      const errorMessage = String(err)
      setError(errorMessage)
      setIsLoading(false)
    }
  }, [])

  const clearComments = useCallback(() => {
    setComments([])
    setError(null)
  }, [])

  return { comments, isLoading, error, fetchComments, clearComments }
}
