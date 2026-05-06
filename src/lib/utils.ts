import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDistanceToNow(date: string | Date): string {
  const now = new Date()
  const past = new Date(date)
  const diffMs = now.getTime() - past.getTime()
  const diffSecs = Math.floor(diffMs / 1000)
  const diffMins = Math.floor(diffSecs / 60)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)

  if (diffDays > 0) {
    return `há ${diffDays} dia${diffDays > 1 ? 's' : ''}`
  }
  if (diffHours > 0) {
    return `há ${diffHours} hora${diffHours > 1 ? 's' : ''}`
  }
  if (diffMins > 0) {
    return `há ${diffMins} minuto${diffMins > 1 ? 's' : ''}`
  }
  return 'agora mesmo'
}
