import { useEffect, useState } from 'react'
import { GearIcon } from '@phosphor-icons/react'
import { getCurrentWindow } from '@tauri-apps/api/window'
import { platform } from '@tauri-apps/plugin-os'
import { useNavigate } from '@tanstack/react-router'

export function TitleBar() {
  const [isMac, setIsMac] = useState<boolean | null>(null)
  const appWindow = getCurrentWindow()
  const navigate = useNavigate()

  useEffect(() => {
    setIsMac(platform() === 'macos')
  }, [])

  const handleDoubleClick = async () => {
    const isMaximized = await appWindow.isMaximized()
    if (isMaximized) {
      await appWindow.unmaximize()
    } else {
      await appWindow.maximize()
    }
  }

  // Não renderizar até saber o sistema operacional
  if (isMac === null) return null
  
  // Só renderizar no macOS
  if (!isMac) return null

  return (
    <header
    data-tauri-drag-region
      onDoubleClick={handleDoubleClick}
      className="fixed top-0 left-0 right-0 h-12 flex items-center justify-between select-none z-50 bg-background/80 backdrop-blur-md border-b"
      style={{
        // Espaço para os botões nativos do macOS (traffic lights)
        paddingLeft: '84px',
        paddingRight: '16px',
      }}
    >
      {/* Título */}
      <div className="flex-1 flex items-center">
        <h1 className="text-sm font-semibold">Lintsy</h1>
      </div>

      {/* Botões customizados (direita) */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => {
            navigate({ to: '/settings' })
          }}
          className="p-2 rounded-lg hover:bg-accent transition-colors"
          title="Configurações"
        >
          <GearIcon size={20} weight="regular" className="text-foreground" />
        </button>
      </div>
    </header>
  )
}
