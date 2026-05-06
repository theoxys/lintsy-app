import { Gear } from '@phosphor-icons/react'
import { Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'

interface UserData {
  name: string
  login: string
  avatarUrl: string
}

interface HomeHeaderProps {
  user?: UserData | null
}

export function HomeHeader({ user }: HomeHeaderProps) {
  return (
    <header
      className="h-[61px] border-b border-border px-5 flex items-center justify-between"
      data-tauri-drag-region
    >
      {/* Left: Window controls + Settings */}
      <div className="flex items-center gap-6">
        {/* Window controls area (macOS) */}
        <div className="w-14" />
        <Button variant="ghost" size="icon-xs" asChild>
          <Link to="/settings">
            <Gear size={18} weight="bold" />
          </Link>
        </Button>
      </div>

      {/* Right: User info */}
      {user && (
        <div className="flex items-center gap-3">
          <img src={user.avatarUrl} alt={user.name} className="size-6 rounded" />
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm text-foreground">{user.name}</span>
            <span className="text-muted-foreground">|</span>
            <span className="text-xs text-muted-foreground">@{user.login}</span>
          </div>
        </div>
      )}
    </header>
  )
}
