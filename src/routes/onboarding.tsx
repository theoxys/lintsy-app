import { createFileRoute, Outlet, useMatchRoute } from '@tanstack/react-router'
import { ProgressIndicator } from '@/components/onboarding/ProgressIndicator'

export const Route = createFileRoute('/onboarding')({
  component: OnboardingLayout,
})

function OnboardingLayout() {
  const matchRoute = useMatchRoute()

  // Determinar step atual baseado na rota
  const getCurrentStep = (): 1 | 2 | 3 | 4 => {
    if (matchRoute({ to: '/onboarding/step-1' })) return 1
    if (matchRoute({ to: '/onboarding/step-2' })) return 2
    if (matchRoute({ to: '/onboarding/step-3' })) return 3
    if (matchRoute({ to: '/onboarding/step-4' })) return 4
    return 1
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8">
      {/* Logo/Branding */}
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold mb-2">Lintsy</h1>
        <p className="text-muted-foreground">Code Review com IA</p>
      </div>

      {/* Progress Indicator */}
      <div className="mb-8">
        <ProgressIndicator currentStep={getCurrentStep()} />
      </div>

      {/* Conteúdo dos steps */}
      <div className="w-full max-w-2xl">
        <Outlet />
      </div>
    </div>
  )
}
