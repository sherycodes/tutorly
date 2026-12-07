export function SessionListSkeleton() {
  return (
    <div className='divide-y rounded-xl border'>
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className='space-y-2 p-4'>
          <div className='h-5 w-48 animate-pulse rounded-md bg-muted' />
          <div className='h-4 w-32 animate-pulse rounded-md bg-muted' />
        </div>
      ))}
    </div>
  );
}
