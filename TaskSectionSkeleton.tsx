import { Skeleton } from "@/components/ui/skeleton";

export function TaskSectionSkeleton() {
  return (
    <div className="space-y-4">
      {/* Task Items Skeleton */}
      <div className="space-y-3">
        {[1, 2, 3].map((task) => (
          <div key={task} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <Skeleton className="w-5 h-5 rounded" />
              <div className="space-y-1">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-3 w-32" />
              </div>
            </div>
            <Skeleton className="w-20 h-6 rounded-full" />
          </div>
        ))}
      </div>
      
      <div className="mt-6">
        <Skeleton className="h-2 w-full rounded-full" />
      </div>
    </div>
  );
}