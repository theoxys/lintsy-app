import { invoke } from '@tauri-apps/api/core'
import { useCallback, useEffect, useState } from 'react'
import type { AIComment, CommentCategory, CommentStatus } from '@/types/diff'
import type {
  RepoPermissions,
  ReviewCommentInput,
  ReviewEvent,
  SubmittedReview,
} from '@/types/github'

// Request/Response types matching the Rust backend
interface AnalyzePRRequest {
  provider: string
  prTitle: string
  prDescription: string | null
  baseBranch: string
  headBranch: string
  files: PRFileForAnalysis[]
  profileName: string
  profilePrompt: string
}

interface PRFileForAnalysis {
  path: string
  status: string
  patch: string
}

interface AICommentResponse {
  filePath: string
  lineNumber: number
  content: string
  category: string
}

interface AnalyzePRResponse {
  comments: AICommentResponse[]
  inputTokens: number | null
  outputTokens: number | null
}

// Database response type (from Tauri commands)
interface AICommentDbResponse {
  id: number
  filePath: string
  lineNumber: number
  content: string
  originalContent: string
  category: string
  status: string
  githubCommentId: number | null
  createdAt: string | null
  updatedAt: string | null
}

// Input type for saving comments
interface CreateAICommentInput {
  filePath: string
  lineNumber: number
  content: string
  category: string
}

// GitHub created comment response
interface CreatedReviewComment {
  id: number
  body: string
  path: string
  line: number | null
  createdAt: string
}

// Hook params (matches the plan)
export interface AnalyzePRParams {
  provider: string
  prTitle: string
  prDescription: string | null
  baseBranch: string
  headBranch: string
  files: PRFileForAnalysis[]
  profileName: string
  profilePrompt: string
}

export interface RegenerateParams {
  provider: string
  comment: AIComment
  prTitle: string
  prDescription: string | null
  baseBranch: string
  headBranch: string
  filePatch: string
  profileName: string
  profilePrompt: string
}

export interface PlaceCommentParams {
  comment: AIComment
  owner: string
  repo: string
  prNumber: number
  commitSha: string
}

export interface SubmitReviewParams {
  owner: string
  repo: string
  prNumber: number
  commitSha: string
  event: ReviewEvent
  body?: string
  pendingComments?: AIComment[]
}

export interface CheckPermissionsParams {
  owner: string
  repo: string
}

export interface UseAIAnalysisResult {
  comments: AIComment[]
  isAnalyzing: boolean
  isLoading: boolean
  isSubmittingReview: boolean
  regeneratingIds: Set<number>
  placingIds: Set<number>
  error: string | null
  tokenUsage: { input: number; output: number } | null
  analyzePR: (params: AnalyzePRParams) => Promise<AIComment[]>
  loadComments: () => Promise<void>
  updateComment: (id: number, content: string) => Promise<void>
  updateCommentStatus: (
    id: number,
    status: CommentStatus,
    githubCommentId?: number
  ) => Promise<void>
  regenerateComment: (params: RegenerateParams) => Promise<void>
  placeComment: (params: PlaceCommentParams) => Promise<void>
  submitReview: (params: SubmitReviewParams) => Promise<SubmittedReview>
  checkRepoPermissions: (params: CheckPermissionsParams) => Promise<RepoPermissions>
  deleteComment: (id: number) => Promise<void>
  clearComments: () => void
  clearError: () => void
}

/**
 * Convert category string to CommentCategory type
 */
function parseCategory(category: string): CommentCategory {
  const validCategories: CommentCategory[] = [
    'bug',
    'suggestion',
    'nitpick',
    'security',
    'performance',
  ]
  const lower = category.toLowerCase() as CommentCategory
  return validCategories.includes(lower) ? lower : 'suggestion'
}

/**
 * Convert status string to CommentStatus type
 */
function parseStatus(status: string): CommentStatus {
  const validStatuses: CommentStatus[] = ['pending', 'sent', 'discarded']
  const lower = status.toLowerCase() as CommentStatus
  return validStatuses.includes(lower) ? lower : 'pending'
}

/**
 * Convert database response to AIComment
 */
function dbResponseToAIComment(comment: AICommentDbResponse): AIComment {
  return {
    id: comment.id,
    filePath: comment.filePath,
    lineNumber: comment.lineNumber,
    content: comment.content,
    originalContent: comment.originalContent,
    category: parseCategory(comment.category),
    status: parseStatus(comment.status),
    githubCommentId: comment.githubCommentId,
    createdAt: comment.createdAt ?? undefined,
    updatedAt: comment.updatedAt ?? undefined,
  }
}

/**
 * Hook to manage AI analysis of PRs with persistence
 */
export function useAIAnalysis(prUrl: string | null): UseAIAnalysisResult {
  const [comments, setComments] = useState<AIComment[]>([])
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmittingReview, setIsSubmittingReview] = useState(false)
  const [regeneratingIds, setRegeneratingIds] = useState<Set<number>>(new Set())
  const [placingIds, setPlacingIds] = useState<Set<number>>(new Set())
  const [error, setError] = useState<string | null>(null)
  const [tokenUsage, setTokenUsage] = useState<{
    input: number
    output: number
  } | null>(null)

  /**
   * Load existing comments from database
   */
  const loadComments = useCallback(async () => {
    if (!prUrl) return

    setIsLoading(true)
    try {
      const dbComments = await invoke<AICommentDbResponse[]>('get_ai_comments', {
        prUrl,
      })
      setComments(dbComments.map(dbResponseToAIComment))
    } catch (err) {
      console.error('Failed to load AI comments:', err)
      // Don't set error state for load failures - just log
    } finally {
      setIsLoading(false)
    }
  }, [prUrl])

  // Load comments when prUrl changes
  useEffect(() => {
    if (prUrl) {
      loadComments()
    } else {
      setComments([])
    }
  }, [prUrl, loadComments])

  /**
   * Analyze PR and save comments to database
   */
  const analyzePR = useCallback(
    async (params: AnalyzePRParams): Promise<AIComment[]> => {
      if (!prUrl) {
        setError('No PR URL provided')
        return []
      }

      setIsAnalyzing(true)
      setError(null)

      try {
        // Delete previous comments for this PR
        await invoke('delete_ai_comments_by_pr', { prUrl })

        const request: AnalyzePRRequest = {
          provider: params.provider,
          prTitle: params.prTitle,
          prDescription: params.prDescription,
          baseBranch: params.baseBranch,
          headBranch: params.headBranch,
          files: params.files,
          profileName: params.profileName,
          profilePrompt: params.profilePrompt,
        }

        const response = await invoke<AnalyzePRResponse>('analyze_pr_with_llm', {
          request,
        })

        // Track token usage if available
        if (response.inputTokens && response.outputTokens) {
          setTokenUsage({
            input: response.inputTokens,
            output: response.outputTokens,
          })
        }

        // Save comments to database
        const commentsToSave: CreateAICommentInput[] = response.comments.map((comment) => ({
          filePath: comment.filePath,
          lineNumber: comment.lineNumber,
          content: comment.content,
          category: comment.category,
        }))

        const savedComments = await invoke<AICommentDbResponse[]>('save_ai_comments', {
          prUrl,
          comments: commentsToSave,
        })

        const aiComments = savedComments.map(dbResponseToAIComment)
        setComments(aiComments)
        setIsAnalyzing(false)
        return aiComments
      } catch (err) {
        const errorMessage = String(err)
        setError(errorMessage)
        setIsAnalyzing(false)
        return []
      }
    },
    [prUrl]
  )

  /**
   * Update comment content (for editing)
   */
  const updateComment = useCallback(async (id: number, content: string) => {
    try {
      const updatedComment = await invoke<AICommentDbResponse>('update_ai_comment_content', {
        id,
        content,
      })

      setComments((prev) =>
        prev.map((c) => (c.id === id ? dbResponseToAIComment(updatedComment) : c))
      )
    } catch (err) {
      console.error('Failed to update comment:', err)
      setError(`Failed to update comment: ${err}`)
    }
  }, [])

  /**
   * Update comment status (pending -> sent/discarded)
   */
  const updateCommentStatus = useCallback(
    async (id: number, status: CommentStatus, githubCommentId?: number) => {
      try {
        const updatedComment = await invoke<AICommentDbResponse>('update_ai_comment_status', {
          id,
          status,
          githubCommentId: githubCommentId ?? null,
        })

        setComments((prev) =>
          prev.map((c) => (c.id === id ? dbResponseToAIComment(updatedComment) : c))
        )
      } catch (err) {
        console.error('Failed to update comment status:', err)
        setError(`Failed to update comment status: ${err}`)
      }
    },
    []
  )

  /**
   * Regenerate a single comment by calling the LLM again for that file
   */
  const regenerateComment = useCallback(
    async (params: RegenerateParams) => {
      const { comment, provider, filePatch, profileName, profilePrompt } = params

      // Mark as regenerating
      setRegeneratingIds((prev) => new Set(prev).add(comment.id))
      setError(null)

      try {
        // Call LLM with just this file
        const request: AnalyzePRRequest = {
          provider,
          prTitle: params.prTitle,
          prDescription: params.prDescription,
          baseBranch: params.baseBranch,
          headBranch: params.headBranch,
          files: [
            {
              path: comment.filePath,
              status: 'modified',
              patch: filePatch,
            },
          ],
          profileName,
          profilePrompt,
        }

        const response = await invoke<AnalyzePRResponse>('analyze_pr_with_llm', {
          request,
        })

        // Find a comment for the same line (or close to it)
        const newComment = response.comments.find(
          (c) => c.filePath === comment.filePath && Math.abs(c.lineNumber - comment.lineNumber) <= 3
        )

        if (newComment) {
          // Update the comment in the database with new content
          const updatedComment = await invoke<AICommentDbResponse>('update_ai_comment_content', {
            id: comment.id,
            content: newComment.content,
          })

          setComments((prev) =>
            prev.map((c) => (c.id === comment.id ? dbResponseToAIComment(updatedComment) : c))
          )
        } else {
          // No new comment generated for this line - keep original
          setError('No new comment generated for this line. The original comment was kept.')
        }
      } catch (err) {
        console.error('Failed to regenerate comment:', err)
        setError(`Failed to regenerate comment: ${err}`)
      } finally {
        setRegeneratingIds((prev) => {
          const next = new Set(prev)
          next.delete(comment.id)
          return next
        })
      }
    },
    [prUrl]
  )

  /**
   * Place a comment on GitHub
   */
  const placeComment = useCallback(
    async (params: PlaceCommentParams) => {
      const { comment, owner, repo, prNumber, commitSha } = params

      // Mark as placing
      setPlacingIds((prev) => new Set(prev).add(comment.id))
      setError(null)

      try {
        const result = await invoke<CreatedReviewComment>('create_pr_review_comment', {
          owner,
          repo,
          number: prNumber,
          body: comment.content,
          commitId: commitSha,
          path: comment.filePath,
          line: comment.lineNumber,
        })

        // Update status to 'sent' with GitHub comment ID
        const updatedComment = await invoke<AICommentDbResponse>('update_ai_comment_status', {
          id: comment.id,
          status: 'sent',
          githubCommentId: result.id,
        })

        setComments((prev) =>
          prev.map((c) => (c.id === comment.id ? dbResponseToAIComment(updatedComment) : c))
        )
      } catch (err) {
        console.error('Failed to place comment:', err)
        setError(`Failed to place comment: ${err}`)
        throw err // Re-throw so caller can handle
      } finally {
        setPlacingIds((prev) => {
          const next = new Set(prev)
          next.delete(comment.id)
          return next
        })
      }
    },
    [prUrl]
  )

  /**
   * Submit a full review to GitHub with all pending comments
   */
  const submitReview = useCallback(
    async (params: SubmitReviewParams): Promise<SubmittedReview> => {
      const { owner, repo, prNumber, commitSha, event, body, pendingComments } = params

      setIsSubmittingReview(true)
      setError(null)

      try {
        // Get pending comments to include in the review
        const commentsToSubmit = pendingComments ?? comments.filter((c) => c.status === 'pending')

        // Convert to ReviewCommentInput format
        const reviewComments: ReviewCommentInput[] = commentsToSubmit.map((c) => ({
          path: c.filePath,
          line: c.lineNumber,
          body: c.content,
        }))

        const result = await invoke<SubmittedReview>('submit_pr_review', {
          owner,
          repo,
          number: prNumber,
          commitId: commitSha,
          body: body ?? null,
          event,
          comments: reviewComments,
        })

        // Mark all submitted comments as 'sent'
        for (const comment of commentsToSubmit) {
          const updatedComment = await invoke<AICommentDbResponse>('update_ai_comment_status', {
            id: comment.id,
            status: 'sent',
            githubCommentId: null, // Review comments don't have individual IDs
          })

          setComments((prev) =>
            prev.map((c) => (c.id === comment.id ? dbResponseToAIComment(updatedComment) : c))
          )
        }

        return result
      } catch (err) {
        console.error('Failed to submit review:', err)
        setError(`Failed to submit review: ${err}`)
        throw err
      } finally {
        setIsSubmittingReview(false)
      }
    },
    [comments]
  )

  /**
   * Check user permissions on a repository
   */
  const checkRepoPermissions = useCallback(
    async (params: CheckPermissionsParams): Promise<RepoPermissions> => {
      const { owner, repo } = params

      try {
        const permissions = await invoke<RepoPermissions>('check_repo_permissions', {
          owner,
          repo,
        })
        return permissions
      } catch (err) {
        console.error('Failed to check repo permissions:', err)
        throw err
      }
    },
    []
  )

  /**
   * Delete a single comment
   */
  const deleteComment = useCallback(async (id: number) => {
    try {
      await invoke('delete_ai_comment', { id })
      setComments((prev) => prev.filter((c) => c.id !== id))
    } catch (err) {
      console.error('Failed to delete comment:', err)
      setError(`Failed to delete comment: ${err}`)
    }
  }, [])

  /**
   * Clear all comments from local state
   */
  const clearComments = useCallback(() => {
    setComments([])
    setTokenUsage(null)
    setError(null)
  }, [])

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  return {
    comments,
    isAnalyzing,
    isLoading,
    isSubmittingReview,
    regeneratingIds,
    placingIds,
    error,
    tokenUsage,
    analyzePR,
    loadComments,
    updateComment,
    updateCommentStatus,
    regenerateComment,
    placeComment,
    submitReview,
    checkRepoPermissions,
    deleteComment,
    clearComments,
    clearError,
  }
}
