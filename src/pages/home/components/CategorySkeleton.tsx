import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent } from "@/components/ui/card"

const CategorySkeleton = () => {
  return (
    <Card className="overflow-hidden rounded-2xl border border-white/50 bg-white/30 py-0 shadow-lg">
      <CardContent className="p-3 pb-0">
        <Skeleton className="aspect-video w-full rounded-xl" />
      </CardContent>
      <div className="flex items-center justify-between px-5 py-5">
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="size-5 rounded-full" />
      </div>
    </Card>
  )
}

export default CategorySkeleton
