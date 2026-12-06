export function CompanionFormSkeleton() {
  return (
    <div className='space-y-6'>
      <div className='space-y-2'>
        <div className='h-4 w-16 animate-pulse rounded-md bg-muted' />
        <div className='h-9 animate-pulse rounded-lg bg-muted' />
      </div>
      <div className='space-y-2'>
        <div className='h-4 w-16 animate-pulse rounded-md bg-muted' />
        <div className='h-20 animate-pulse rounded-lg bg-muted' />
      </div>
      <div className='grid gap-4 sm:grid-cols-2'>
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className='space-y-2'>
            <div className='h-4 w-24 animate-pulse rounded-md bg-muted' />
            <div className='h-9 animate-pulse rounded-lg bg-muted' />
          </div>
        ))}
      </div>
      <div className='h-6 w-40 animate-pulse rounded-md bg-muted' />
      <div className='h-9 animate-pulse rounded-lg bg-muted' />
    </div>
  );
}
