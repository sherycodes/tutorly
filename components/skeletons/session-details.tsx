export function SessionDetailsSkeleton() {
  return (
    <div className='space-y-6'>
      <div className='space-y-3'>
        <div className='h-4 w-24 animate-pulse rounded-md bg-muted' />
        <div className='h-9 w-64 animate-pulse rounded-md bg-muted' />
        <div className='h-5 w-48 animate-pulse rounded-md bg-muted' />
      </div>
      <div className='h-80 animate-pulse rounded-xl bg-muted' />
    </div>
  );
}
