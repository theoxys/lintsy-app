export interface GitHubUser {
  login: string
  name: string | null
  avatar_url: string
}

export interface ParsedPRUrl {
  owner: string
  repo: string
  number: number
}

export interface PRUser {
  login: string
  avatar_url: string
}

export interface PRBranch {
  ref_name: string
  sha: string
}

export interface PullRequest {
  id: number
  number: number
  title: string
  body: string | null
  state: 'open' | 'closed' | 'merged'
  html_url: string
  user: PRUser
  head: PRBranch
  base: PRBranch
  additions: number
  deletions: number
  changed_files: number
  created_at: string
  updated_at: string
  repository: string
}

export interface PRFile {
  sha: string
  filename: string
  status: 'added' | 'removed' | 'modified' | 'renamed' | 'copied' | 'changed' | 'unchanged'
  additions: number
  deletions: number
  patch: string | null
  previous_filename: string | null
}

export interface PRCommentUser {
  login: string
  avatar_url: string
}

export interface PRComment {
  id: number
  body: string
  path: string
  line: number | null
  original_line: number | null
  user: PRCommentUser
  created_at: string
  in_reply_to_id: number | null
}

// Review submission types
export type ReviewEvent = 'APPROVE' | 'REQUEST_CHANGES' | 'COMMENT'

export interface ReviewCommentInput {
  path: string
  line: number
  body: string
}

export interface SubmitReviewRequest {
  owner: string
  repo: string
  number: number
  commitId: string
  body?: string
  event: ReviewEvent
  comments: ReviewCommentInput[]
}

export interface SubmittedReview {
  id: number
  state: string
  body: string | null
  submitted_at: string | null
}

export interface RepoPermissions {
  can_push: boolean
  can_pull: boolean
  can_admin: boolean
}
