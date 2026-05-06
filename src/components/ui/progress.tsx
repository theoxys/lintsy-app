import { cn } from '@/lib/utils'

const sizeClasses = {
  sm: 'h-1',
  md: 'h-2',
}

interface ProgressProps {
  value: number
  max?: number
  size?: keyof typeof sizeClasses
  showLabel?: boolean
  className?: string
}

export function Progress({
  value,
  max = 100,
  size = 'md',
  showLabel = false,
  className,
}: ProgressProps) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100))

  return (
    <div className={cn('w-full', className)}>
      <div
        className={cn('w-full overflow-hidden rounded-full bg-muted', sizeClasses[size])}
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
      >
        <div
          className={cn(
            'h-full rounded-full bg-primary transition-all duration-300 ease-out',
            sizeClasses[size]
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showLabel && (
        <span className="text-muted-foreground text-xs mt-1 block text-right">
          {Math.round(percentage)}%
        </span>
      )}
    </div>
  )
}
