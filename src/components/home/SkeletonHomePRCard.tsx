import { Skeleton, SkeletonText } from '@/components/ui/skeleton'

export function SkeletonHomePRCard() {
  return (
    <div className="w-full bg-white border border-gray-200 p-3.5">
      {/* Title + CI Status */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex-1 space-y-1.5">
          <SkeletonText className="w-full" />
          <SkeletonText className="w-4/5" />
        </div>
        <Skeleton className="size-7 shrink-0" />
      </div>

      {/* PR Number + Author */}
      <SkeletonText className="w-1/3 h-3 mb-2" />

      {/* Review Status Badge */}
      <Skeleton className="h-5 w-28 mb-2" />

      {/* Time + Stats */}
      <div className="flex items-center justify-between">
        <Skeleton className="h-3 w-16" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-3 w-8" />
          <Skeleton className="h-3 w-8" />
        </div>
      </div>
    </div>
  )
}
