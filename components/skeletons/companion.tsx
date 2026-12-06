export function CompanionSkeleton() {
  return (
    <div className='space-y-6'>
      <div className='space-y-3'>
        <div className='h-5 w-20 animate-pulse rounded-md bg-muted' />
        <div className='h-9 w-72 animate-pulse rounded-md bg-muted' />
        <div className='h-5 w-96 max-w-full animate-pulse rounded-md bg-muted' />
      </div>
      <div className='h-28 animate-pulse rounded-xl bg-muted' />
    </div>
  );
}
