export function BillingSkeleton() {
  return (
    <div className='grid gap-4 md:grid-cols-2'>
      {Array.from({ length: 2 }).map((_, index) => (
        <div key={index} className='space-y-5 rounded-xl border p-6'>
          <div className='space-y-2'>
            <div className='h-6 w-20 animate-pulse rounded-md bg-muted' />
            <div className='h-4 w-56 animate-pulse rounded-md bg-muted' />
          </div>
          <div className='h-10 w-28 animate-pulse rounded-md bg-muted' />
          <div className='space-y-2'>
            {Array.from({ length: 4 }).map((_, line) => (
              <div
                key={line}
                className='h-4 w-48 animate-pulse rounded-md bg-muted'
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
