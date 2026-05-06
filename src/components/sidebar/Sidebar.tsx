import { Gear, SidebarSimple } from '@phosphor-icons/react'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { FileTree } from '@/components/diff'
import { Button } from '@/components/ui/button'
import type { FileTreeItem } from '@/types/diff'
import { PRHeaderCard, type PRHeaderData } from './PRHeaderCard'
import type { PRCardData } from './PRList'
import { PRList } from './PRList'
import { URLInput } from './URLInput'
import { UserProfileCard } from './UserProfileCard'

export type { PRCardData }

interface UserData {
  name: string
  login: string
  avatarUrl: string
}

interface SidebarProps {
  prs: PRCardData[]
  selectedPR?: PRHeaderData | null
  selectedPRId?: number
  selectedFilePath?: string
  fileTree?: FileTreeItem[]
  user?: UserData | null
  onSelectPR: (pr: PRCardData) => void
  onDeselectPR?: () => void
  onSelectFile?: (path: string) => void
  onURLSubmit: (url: string) => void
  onRefresh: () => void
  onToggleSidebar?: () => void
  isLoading?: boolean
  isRefreshing?: boolean
  hideHeader?: boolean
}

export function Sidebar({
  prs,
  selectedPR,
  selectedPRId,
  selectedFilePath,
  fileTree = [],
  user,
  onSelectPR,
  onDeselectPR,
  onSelectFile,
  onURLSubmit,
  onRefresh,
  onToggleSidebar,
  isLoading,
  isRefreshing,
  hideHeader,
}: SidebarProps) {
  const { t } = useTranslation()
  const hasPRSelected = !!selectedPR

  return (
    <aside className="w-[330px] h-full flex flex-col border-r bg-sidebar shrink-0">
      {/* Top Bar - System Actions (hidden when TitleBar handles it) */}
      {!hideHeader && (
        <div
          className="h-[61px] border-b px-5 flex items-center justify-between"
          data-tauri-drag-region
        >
          {/* Window controls area (macOS) */}
          <div className="w-14" />

          {/* Actions */}
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon-xs" asChild>
              <Link to="/settings">
                <Gear size={18} weight="bold" />
              </Link>
            </Button>
            {onToggleSidebar && (
              <Button variant="ghost" size="icon-xs" onClick={onToggleSidebar}>
                <SidebarSimple size={18} weight="bold" />
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Content - Changes based on whether a PR is selected */}
      {hasPRSelected ? (
        <>
          {/* PR Header Card */}
          <PRHeaderCard pr={selectedPR} onBack={onDeselectPR ?? (() => {})} />

          {/* File Tree */}
          <div className="flex-1 overflow-y-auto p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-foreground">
                {t('main.sidebar.prsToReview')}
              </h3>
              <span className="text-xs text-muted-foreground font-medium">({prs.length})</span>
            </div>
            {fileTree.length > 0 && (
              <FileTree
                items={fileTree}
                selectedPath={selectedFilePath}
                onSelectFile={onSelectFile}
              />
            )}
          </div>
        </>
      ) : (
        <>
          {/* URL Input Section */}
          <div className="border-b p-5 space-y-2">
            <URLInput onSubmit={onURLSubmit} isLoading={isLoading} />
          </div>

          {/* PR List */}
          <PRList
            prs={prs}
            selectedPRId={selectedPRId}
            onSelectPR={onSelectPR}
            onRefresh={onRefresh}
            isLoading={isLoading}
            isRefreshing={isRefreshing}
          />
        </>
      )}

      {/* User Profile - Always visible at bottom */}
      {user && <UserProfileCard user={user} />}
    </aside>
  )
}
