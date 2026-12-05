export function PosterCardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[2/3] w-full rounded-lg bg-[#181818]" />
      <div className="mt-2 h-3.5 w-4/5 rounded bg-[#181818]" />
      <div className="mt-1.5 h-3 w-1/2 rounded bg-[#181818]" />
    </div>
  );
}

export function LoadingSkeleton({ count = 12, variant = 'grid' }) {
  if (variant === 'row') {
    return (
      <div className="flex gap-3 overflow-hidden">
        {Array.from({ length: count }).map((_, idx) => (
          <div key={idx} className="w-[140px] shrink-0 sm:w-[165px]">
            <PosterCardSkeleton />
          </div>
        ))}
      </div>
    );
  }

  if (variant === 'details') {
    return (
      <div className="animate-pulse space-y-6">
        <div className="h-[260px] w-full rounded-xl bg-[#181818] sm:h-[360px]" />
        <div className="flex flex-col gap-6 sm:flex-row">
          <div className="h-[260px] w-[175px] shrink-0 rounded-lg bg-[#181818]" />
          <div className="flex-1 space-y-3">
            <div className="h-7 w-2/3 rounded bg-[#181818]" />
            <div className="h-4 w-1/3 rounded bg-[#181818]" />
            <div className="h-20 w-full rounded bg-[#181818]" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {Array.from({ length: count }).map((_, idx) => (
        <PosterCardSkeleton key={idx} />
      ))}
    </div>
  );
}
