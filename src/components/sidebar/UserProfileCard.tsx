import { cn } from '@/lib/utils'

interface UserProfileCardProps {
  user: {
    name: string
    login: string
    avatarUrl: string
  }
  className?: string
}

export function UserProfileCard({ user, className }: UserProfileCardProps) {
  return (
    <div className={cn('border-t p-5', className)}>
      <div className="flex items-center gap-3">
        <img src={user.avatarUrl} alt={user.name} className="size-9 rounded shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-sm text-foreground truncate">{user.name}</p>
          <p className="text-xs text-muted-foreground truncate">@{user.login}</p>
        </div>
      </div>
    </div>
  )
}
