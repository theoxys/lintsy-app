import { Outlet, createRootRoute } from '@tanstack/react-router'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import { platform } from '@tauri-apps/plugin-os'
import { useEffect, useState } from 'react'
import { TitleBar } from '@/components/TitleBar'

export const Route = createRootRoute({
  component: RootComponent,
})

function RootComponent() {
  const [isMac, setIsMac] = useState(false)
  
  useEffect(() => {
    setIsMac(platform() === 'macos')
  }, [])
  
  return (
    <>
      <TitleBar />
      
      {/* Conteúdo principal - pt-12 apenas no macOS onde temos title bar */}
      <div className={isMac ? 'pt-12' : ''}>
        <Outlet />
      </div>
      
      {/* <TanStackRouterDevtools position="bottom-right" /> */}
    </>
  )
}
