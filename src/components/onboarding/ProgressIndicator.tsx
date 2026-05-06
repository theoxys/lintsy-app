import { Check } from '@phosphor-icons/react'
import { cn } from '@/lib/utils'

interface ProgressIndicatorProps {
  currentStep: 1 | 2 | 3 | 4
}

export function ProgressIndicator({ currentStep }: ProgressIndicatorProps) {
  const steps = [1, 2, 3, 4]

  return (
    <div className="flex items-center justify-center gap-2">
      {steps.map((step, index) => (
        <div key={step} className="flex items-center">
          {/* Dot/Circle */}
          <div
            className={cn(
              'flex items-center justify-center w-10 h-10 rounded-full border-2 transition-colors',
              step < currentStep && 'bg-primary border-primary text-primary-foreground',
              step === currentStep && 'border-primary text-primary bg-background',
              step > currentStep && 'border-muted-foreground/30 text-muted-foreground'
            )}
          >
            {step < currentStep ? (
              <Check size={20} weight="bold" />
            ) : (
              <span className="font-semibold">{step}</span>
            )}
          </div>

          {/* Line connecting dots */}
          {index < steps.length - 1 && (
            <div
              className={cn(
                'w-12 h-0.5 transition-colors',
                step < currentStep ? 'bg-primary' : 'bg-muted-foreground/30'
              )}
            />
          )}
        </div>
      ))}
    </div>
  )
}
