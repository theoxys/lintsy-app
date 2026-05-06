import { cn, formatDistanceToNow } from '@/lib/utils'
import type { GitHubComment } from '@/types/diff'

interface GitHubCommentCardProps {
  comment: GitHubComment
  className?: string
}

export function GitHubCommentCard({ comment, className }: GitHubCommentCardProps) {
  return (
    <div
      className={cn(
        'border border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/30 p-4',
        className
      )}
    >
      <div className="flex items-start gap-3">
        <img
          src={comment.user.avatarUrl}
          alt={comment.user.login}
          className="size-6 rounded shrink-0"
        />
        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-bold text-xs text-foreground">{comment.user.login}</span>
            <span className="text-xs font-mono text-muted-foreground">
              {formatDistanceToNow(comment.createdAt)}
            </span>
          </div>
          <p className="text-sm text-foreground font-mono leading-relaxed">{comment.body}</p>
        </div>
      </div>
    </div>
  )
}
