import type { ReactNode } from 'react'
import { type PRCardData, type PRHeaderData, Sidebar } from '@/components/sidebar'
import type { FileTreeItem } from '@/types/diff'

interface UserData {
  name: string
  login: string
  avatarUrl: string
}

interface MainLayoutProps {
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
  hideSidebarHeader?: boolean
  children: ReactNode
}

export function MainLayout({
  prs,
  selectedPR,
  selectedPRId,
  selectedFilePath,
  fileTree,
  user,
  onSelectPR,
  onDeselectPR,
  onSelectFile,
  onURLSubmit,
  onRefresh,
  onToggleSidebar,
  isLoading,
  isRefreshing,
  hideSidebarHeader,
  children,
}: MainLayoutProps) {
  return (
    <div className="flex flex-1 overflow-hidden">
      <Sidebar
        prs={prs}
        selectedPR={selectedPR}
        selectedPRId={selectedPRId}
        selectedFilePath={selectedFilePath}
        fileTree={fileTree}
        user={user}
        onSelectPR={onSelectPR}
        onDeselectPR={onDeselectPR}
        onSelectFile={onSelectFile}
        onURLSubmit={onURLSubmit}
        onRefresh={onRefresh}
        onToggleSidebar={onToggleSidebar}
        isLoading={isLoading}
        isRefreshing={isRefreshing}
        hideHeader={hideSidebarHeader}
      />
      <main className="flex-1 flex flex-col overflow-hidden bg-background">{children}</main>
    </div>
  )
}
