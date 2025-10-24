"use client"

export function CardSkeleton() {
  return (
    <div className="border-0 bg-white/5 backdrop-blur-xl rounded-xl p-6">
      <div className="animate-pulse">
        <div className="flex items-center justify-between mb-4">
          <div className="h-4 bg-gray-700 rounded w-1/3"></div>
          <div className="h-8 w-8 bg-gray-700 rounded-lg"></div>
        </div>
        <div className="h-8 bg-gray-700 rounded w-1/2 mb-2"></div>
        <div className="h-4 bg-gray-700 rounded w-1/4"></div>
      </div>
    </div>
  )
}

export function TableSkeleton() {
  return (
    <div className="border-0 bg-white/5 backdrop-blur-xl rounded-xl p-6">
      <div className="animate-pulse">
        <div className="h-6 bg-gray-700 rounded w-1/4 mb-6"></div>
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center space-x-4">
              <div className="h-10 w-10 bg-gray-700 rounded-lg"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-700 rounded w-3/4"></div>
                <div className="h-3 bg-gray-700 rounded w-1/2"></div>
              </div>
              <div className="h-6 bg-gray-700 rounded w-16"></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function ChartSkeleton() {
  return (
    <div className="border-0 bg-white/5 backdrop-blur-xl rounded-xl p-6 h-80">
      <div className="animate-pulse h-full">
        <div className="h-6 bg-gray-700 rounded w-1/3 mb-6"></div>
        <div className="h-full bg-gray-700/20 rounded"></div>
      </div>
    </div>
  )
}