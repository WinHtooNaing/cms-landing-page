import { Skeleton } from "@/components/ui/skeleton"

const ProductDetailsSkeleton = () => {
  return (
    <div className="wrap pt-6 pb-10">
      <Skeleton className="h-4 w-64 rounded-full" />

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
        <Skeleton className="aspect-square w-full rounded-[1.75rem]" />

        <div className="flex flex-col gap-4 py-2">
          <div className="flex gap-2">
            <Skeleton className="h-7 w-24 rounded-full" />
            <Skeleton className="h-7 w-20 rounded-full" />
          </div>
          <Skeleton className="h-10 w-11/12 rounded-xl" />
          <Skeleton className="h-10 w-2/3 rounded-xl" />
          <Skeleton className="mt-2 h-28 w-full rounded-2xl" />
          <Skeleton className="h-5 w-full rounded-full" />
          <Skeleton className="h-5 w-10/12 rounded-full" />
          <Skeleton className="h-5 w-8/12 rounded-full" />
          <div className="mt-2 flex gap-3">
            <Skeleton className="h-12 w-32 rounded-full" />
            <Skeleton className="h-12 flex-1 rounded-full" />
          </div>
          <Skeleton className="h-12 w-full rounded-full" />
        </div>
      </div>

      <div className="mt-16 space-y-6">
        <Skeleton className="h-9 w-56 rounded-lg" />
        <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="aspect-[4/5] w-full rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  )
}

export default ProductDetailsSkeleton
