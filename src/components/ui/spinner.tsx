import { CircleNotch } from '@phosphor-icons/react'
import { cn } from '@/lib/utils'

const sizeClasses = {
  xs: 'size-4',
  sm: 'size-5',
  md: 'size-6',
  lg: 'size-8',
}

interface SpinnerProps {
  size?: keyof typeof sizeClasses
  className?: string
  label?: string
}

export function Spinner({ size = 'md', className, label }: SpinnerProps) {
  return (
    <span className="inline-flex items-center gap-2" role="status" aria-label={label || 'Loading'}>
      <CircleNotch className={cn('animate-spin', sizeClasses[size], className)} weight="bold" />
      {label && <span className="text-muted-foreground text-sm">{label}</span>}
    </span>
  )
}
