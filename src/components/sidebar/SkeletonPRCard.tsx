import { Skeleton, SkeletonCircle, SkeletonText } from '@/components/ui/skeleton'

export function SkeletonPRCard() {
  return (
    <div className="w-full p-3 rounded-lg">
      <div className="flex items-start gap-3">
        <Skeleton className="size-[18px] rounded shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0 space-y-2">
          <SkeletonText className="w-4/5" />
          <SkeletonText className="w-2/5 h-3" />
          <div className="flex items-center gap-2 mt-1.5">
            <SkeletonCircle className="size-4" />
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-3 w-8" />
            <Skeleton className="h-3 w-8" />
          </div>
        </div>
      </div>
    </div>
  )
}
