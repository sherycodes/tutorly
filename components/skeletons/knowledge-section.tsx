export function KnowledgeSectionSkeleton() {
  return (
    <div className='space-y-4'>
      <div className='flex items-end justify-between gap-4'>
        <div className='space-y-2'>
          <div className='h-6 w-32 animate-pulse rounded-md bg-muted' />
          <div className='h-4 w-64 animate-pulse rounded-md bg-muted' />
        </div>
        <div className='h-8 w-28 animate-pulse rounded-lg bg-muted' />
      </div>
      <div className='h-32 animate-pulse rounded-xl bg-muted' />
    </div>
  );
}
