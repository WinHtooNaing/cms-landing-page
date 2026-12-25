import { Skeleton } from "../ui/skeleton"

const ProductSkeleton = () => {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-border/80 bg-card p-3">
      <Skeleton className="aspect-square w-full rounded-xl" />
      <div className="flex flex-col gap-2.5 px-1 pt-3.5 pb-1">
        <Skeleton className="h-3 w-1/2 rounded-full" />
        <Skeleton className="h-4 w-11/12 rounded-full" />
        <Skeleton className="h-4 w-2/3 rounded-full" />
        <div className="mt-2 flex items-center justify-between">
          <Skeleton className="h-5 w-24 rounded-full" />
          <Skeleton className="size-10 rounded-full" />
        </div>
      </div>
    </div>
  )
}

export default ProductSkeleton
