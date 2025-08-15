import { Skeleton } from "@/components/ui/skeleton";

export function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 via-sage-50/30 to-softblue-50/20 font-sans leading-relaxed w-full max-w-full overflow-x-hidden">
      {/* Header Skeleton */}
      <header className="bg-white/90 backdrop-blur-md shadow-sm border-b border-sage-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo Skeleton */}
            <div className="flex items-center space-x-2 lg:space-x-3">
              <Skeleton className="w-10 h-10 lg:w-12 lg:h-12 rounded-xl" />
              <div className="hidden sm:block space-y-1">
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-3 w-32" />
              </div>
            </div>
            
            {/* Navigation & Profile Skeleton */}
            <div className="flex items-center space-x-2 lg:space-x-4">
              <div className="hidden lg:flex items-center space-x-2">
                <Skeleton className="h-8 w-20" />
                <Skeleton className="h-8 w-24" />
                <Skeleton className="h-8 w-20" />
              </div>
              <div className="hidden md:block">
                <Skeleton className="h-10 w-40" />
              </div>
              <div className="flex items-center space-x-2">
                <div className="flex items-center space-x-2 px-3 py-2 rounded-lg">
                  <Skeleton className="w-8 h-8 lg:w-9 lg:h-9 rounded-full" />
                  <div className="hidden sm:block space-y-1">
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                </div>
                <Skeleton className="w-8 h-8 rounded-lg" />
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8 mobile-bottom-padding w-full">
        {/* Welcome Section Skeleton */}
        <div className="bg-gradient-to-r from-white via-sage-50/80 to-softblue-50/80 rounded-xl p-6 lg:p-8 mb-8 border border-sage-100 shadow-sm backdrop-blur-sm">
          <div className="max-w-3xl space-y-4">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-5 w-full" />
            <div className="bg-white/60 backdrop-blur-sm rounded-lg p-4 border border-sage-200/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Skeleton className="w-8 h-8 rounded-full" />
                  <div className="space-y-1">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                </div>
                <Skeleton className="h-8 w-24" />
              </div>
            </div>
          </div>
        </div>

        {/* Progress Overview Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-xl p-6 shadow-sm border border-sage-100">
              <div className="flex items-center justify-between mb-4">
                <Skeleton className="w-10 h-10 rounded-lg" />
                <Skeleton className="w-16 h-6 rounded-full" />
              </div>
              <Skeleton className="h-6 w-8 mb-2" />
              <Skeleton className="h-4 w-24" />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 lg:gap-8">
          {/* Left Column - Task Sections */}
          <div className="xl:col-span-3 space-y-6 lg:space-y-8">
            {/* Task Sections Skeleton */}
            {[1, 2, 3, 4].map((section) => (
              <div key={section} className="bg-white rounded-xl shadow-sm border border-sage-100 p-6 lg:p-8">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <Skeleton className="w-10 h-10 rounded-lg" />
                    <div className="space-y-2">
                      <Skeleton className="h-6 w-32" />
                      <Skeleton className="h-4 w-48" />
                    </div>
                  </div>
                  <Skeleton className="w-16 h-6 rounded-full" />
                </div>
                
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
                
                <div className="mt-6 flex items-center justify-between">
                  <Skeleton className="h-2 w-full rounded-full" />
                </div>
              </div>
            ))}
          </div>

          {/* Right Column - Regional Resources & Family */}
          <div className="xl:col-span-1 space-y-6 lg:space-y-8">
            {/* Regional Resources Skeleton */}
            <div className="bg-white rounded-xl shadow-sm border border-sage-100 p-6">
              <div className="flex items-center space-x-3 mb-4">
                <Skeleton className="w-8 h-8 rounded-full" />
                <Skeleton className="h-5 w-32" />
              </div>
              <Skeleton className="h-8 w-full mb-4 rounded-lg" />
              <div className="space-y-3">
                {[1, 2, 3].map((resource) => (
                  <div key={resource} className="p-3 border border-gray-200 rounded-lg">
                    <div className="flex items-center space-x-3 mb-2">
                      <Skeleton className="w-6 h-6 rounded" />
                      <Skeleton className="h-4 w-24" />
                    </div>
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-32 mt-1" />
                  </div>
                ))}
              </div>
            </div>

            {/* Family Management Skeleton */}
            <div className="bg-white rounded-xl shadow-sm border border-sage-100 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <Skeleton className="w-8 h-8 rounded-full" />
                  <Skeleton className="h-5 w-32" />
                </div>
                <Skeleton className="w-8 h-8 rounded" />
              </div>
              <div className="space-y-3">
                {[1, 2].map((member) => (
                  <div key={member} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                    <Skeleton className="w-8 h-8 rounded-full" />
                    <div className="flex-1 space-y-1">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-3 w-32" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Activity Feed Skeleton */}
            <div className="bg-white rounded-xl shadow-sm border border-sage-100 p-6">
              <div className="flex items-center space-x-3 mb-4">
                <Skeleton className="w-8 h-8 rounded-full" />
                <Skeleton className="h-5 w-28" />
              </div>
              <div className="space-y-4">
                {[1, 2, 3].map((activity) => (
                  <div key={activity} className="flex items-start space-x-3">
                    <Skeleton className="w-6 h-6 rounded-full mt-1" />
                    <div className="flex-1 space-y-1">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}