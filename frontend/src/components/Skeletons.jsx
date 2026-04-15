// Loading skeleton components for better UX

// Generic skeleton block
export const Skeleton = ({ className = '' }) => (
  <div className={`skeleton ${className}`} />
);

// Service card skeleton
export const ServiceCardSkeleton = () => (
  <div className="card overflow-hidden">
    <div className="skeleton h-36 rounded-none" />
    <div className="p-5 space-y-3">
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-2/3" />
      <div className="flex justify-between pt-1">
        <Skeleton className="h-6 w-20" />
        <Skeleton className="h-5 w-24" />
      </div>
    </div>
  </div>
);

// Stat card skeleton
export const StatCardSkeleton = () => (
  <div className="card p-6 space-y-3">
    <Skeleton className="h-4 w-24" />
    <Skeleton className="h-8 w-16" />
    <Skeleton className="h-3 w-32" />
  </div>
);

// Table row skeleton
export const TableRowSkeleton = ({ cols = 5 }) => (
  <tr className="border-b border-white/5">
    {Array.from({ length: cols }).map((_, i) => (
      <td key={i} className="px-4 py-4">
        <Skeleton className="h-4 w-full" />
      </td>
    ))}
  </tr>
);

// Full page loader
export const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="text-center">
      <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
      <p className="text-white/40 text-sm">Loading...</p>
    </div>
  </div>
);
