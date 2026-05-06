import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import React, { useEffect } from 'react'
import ReactDOM from 'react-dom/client'
import { GitHubProfileProvider } from './components/GitHubProfileProvider'
import { ThemeProvider } from './components/ThemeProvider'
import { getRouter } from './router'
import { useSettingsStore } from './stores/settingsStore'
import './lib/i18n' // Initialize i18n
import './styles.css'

// Create a QueryClient instance
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

// Create router instance
const router = getRouter()

// Register the router instance for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

function App() {
  const loadSettings = useSettingsStore((state) => state.loadSettings)

  // Load settings on app start
  useEffect(() => {
    loadSettings()
  }, [loadSettings])

  return (
    <ThemeProvider>
      <GitHubProfileProvider>
        <RouterProvider router={router} />
      </GitHubProfileProvider>
    </ThemeProvider>
  )
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </React.StrictMode>
)
