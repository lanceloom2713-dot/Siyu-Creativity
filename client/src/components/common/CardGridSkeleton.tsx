export function CardGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4" aria-label="Loading catalogue" aria-busy="true">
      {Array.from({ length: count }, (_, index) => (
        <div className="min-h-[420px] animate-pulse overflow-hidden rounded-[1.5rem] bg-white shadow-soft" key={index}>
          <div className="aspect-[4/3] bg-ink/10" />
          <div className="grid gap-3 p-5">
            <div className="h-6 w-3/4 rounded bg-ink/10" />
            <div className="h-4 rounded bg-ink/5" />
            <div className="h-4 w-5/6 rounded bg-ink/5" />
          </div>
        </div>
      ))}
    </div>
  );
}
